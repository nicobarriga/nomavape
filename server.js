// Backend para NØMA - Mercado Pago + Supabase
// Para Vercel

const express = require('express');
const cors = require('cors');
const mercadopago = require('mercadopago');
const { createClient } = require('@supabase/supabase-js');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Configurar Mercado Pago
mercadopago.configure({
    access_token: process.env.MERCADOPAGO_ACCESS_TOKEN
});

// Configurar Supabase
const supabase = createClient(
    process.env.SUPABASE_URL, 
    process.env.SUPABASE_ANON_KEY
);

// Endpoint para crear preferencia de pago
app.post('/api/crear-preferencia', async (req, res) => {
    try {
        const { producto, orden_id, cliente } = req.body;
        
        // Obtener información del producto
        const productos = {
            'boost-citrico': { nombre: 'NØMA BOOST - Sabor cítrico', precio: 19990 },
            'ease-herbal': { nombre: 'NØMA EASE - Sabor herbal', precio: 19990 },
            'dream-frutal': { nombre: 'NØMA DREAM - Sabor frutal', precio: 19990 }
        };
        
        const productoInfo = productos[producto];
        if (!productoInfo) {
            throw new Error('Producto no válido');
        }
        
        // Crear preferencia en Mercado Pago
        const preference = {
            items: [{
                title: productoInfo.nombre,
                quantity: 1,
                unit_price: productoInfo.precio,
                currency_id: 'CLP'
            }],
            payer: {
                name: cliente.nombre,
                surname: cliente.apellido,
                email: cliente.email,
                phone: {
                    area_code: '56',
                    number: parseInt(cliente.telefono)
                },
                identification: {
                    type: 'RUT',
                    number: cliente.rut
                },
                address: {
                    street_name: cliente.direccion,
                    city_name: cliente.comuna
                }
            },
            back_urls: {
                success: 'https://www.nomavape.cl/compra-exitosa.html',
                failure: 'https://www.nomavape.cl/pago-fallido.html',
                pending: 'https://www.nomavape.cl/pago-pendiente.html'
            },
            auto_return: 'approved',
            external_reference: orden_id.toString(),
            notification_url: 'https://api.nomavape.cl/api/webhook-mercadopago',
            metadata: {
                orden_id: orden_id,
                producto: producto,
                cliente: cliente.nombre + ' ' + cliente.apellido
            }
        };
        
        console.log('Creando preferencia para orden:', orden_id, 'producto:', producto);
        
        const response = await mercadopago.preferences.create(preference);
        
        // Actualizar orden en Supabase con el ID de la preferencia
        await supabase
            .from('ordenes')
            .update({ 
                mercadopago_preference_id: response.body.id,
                fecha_actualizacion: new Date().toISOString()
            })
            .eq('id', orden_id);
        
        res.json({
            id: response.body.id,
            init_point: response.body.init_point
        });
        
    } catch (error) {
        console.error('Error creando preferencia:', error);
        res.status(500).json({ 
            error: 'Error al crear preferencia de pago',
            details: error.message 
        });
    }
});

// Webhook para notificaciones de Mercado Pago
app.post('/api/webhook-mercadopago', async (req, res) => {
    try {
        console.log('🔔 Webhook recibido:', JSON.stringify(req.body, null, 2));
        const { type, data } = req.body;
        
        if (type === 'payment') {
            const paymentId = data.id;
            
            // Obtener detalles del pago
            const payment = await mercadopago.payment.findById(paymentId);
            const externalReference = payment.body.external_reference;
            
            // Actualizar estado de la orden en Supabase
            const estado = payment.body.status === 'approved' ? 'confirmado' : 
                         payment.body.status === 'pending' ? 'pendiente' : 'cancelado';
            
            await supabase
                .from('ordenes')
                .update({ 
                    estado: estado,
                    mercadopago_payment_id: paymentId,
                    total: payment.body.transaction_amount,
                    fecha_actualizacion: new Date().toISOString()
                })
                .eq('id', externalReference);
            
            console.log(`✅ Orden ${externalReference} actualizada a estado: ${estado}`);
        } else {
            console.log('⚠️ Tipo de notificación no manejado:', type, 'Datos:', data);
        }
        
        res.status(200).send('OK');
        
    } catch (error) {
        console.error('Error en webhook:', error);
        res.status(500).send('Error');
    }
});

// Endpoint para verificar estado de orden
app.get('/api/orden/:id', async (req, res) => {
    try {
        const { data, error } = await supabase
            .from('ordenes')
            .select('*')
            .eq('id', req.params.id)
            .single();
        
        if (error) {
            throw new Error(error.message);
        }
        
        res.json(data);
        
    } catch (error) {
        console.error('Error obteniendo orden:', error);
        res.status(500).json({ 
            error: 'Error al obtener orden',
            details: error.message 
        });
    }
});

// Health check
app.get('/api/health', (req, res) => {
    res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

module.exports = app;
