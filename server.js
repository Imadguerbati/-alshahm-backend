const express = require('express');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;

// middlewares
app.use(cors());
app.use(express.json());

// تخزين مؤقت في الذاكرة (لاحقاً يمكن ربطه بقاعدة بيانات)
let orders = [];
let products = [];
let users = [];

// إنشاء طلب جديد (يستدعى من الزبون عند الشراء)
app.post('/api/orders', (req, res) => {
  const order = req.body;

  // إعطاء ID إذا لم يكن موجوداً
  if (!order.id) {
    order.id = Date.now();
  }

  // حالات افتراضية
  order.status = order.status || 'pending';
  order.paymentConfirmed = order.paymentConfirmed || false;
  order.deliveryStatus = order.deliveryStatus || 'pending';

  orders.push(order);
  console.log('New order:', order.id);
  res.json({ success: true, order });
});

// جلب كل الطلبات (لوحة المدير)
app.get('/api/orders', (req, res) => {
  res.json(orders);
});

// تأكيد الدفع
app.patch('/api/orders/:id/confirm-payment', (req, res) => {
  const id = Number(req.params.id);
  const order = orders.find(o => o.id === id);

  if (!order) {
    return res.status(404).json({ success: false, message: 'Order not found' });
  }

  order.paymentConfirmed = true;
  order.status = 'confirmed';
  order.deliveryStatus = order.deliveryStatus || 'pending';

  res.json({ success: true, order });
});

// تأكيد التسليم
app.patch('/api/orders/:id/deliver', (req, res) => {
  const id = Number(req.params.id);
  const order = orders.find(o => o.id === id);

  if (!order) {
    return res.status(404).json({ success: false, message: 'Order not found' });
  }

  order.deliveryStatus = 'delivered';
  res.json({ success: true, order });
});

// اختبار
app.get('/', (req, res) => {
  res.send('Alshahm Backend is running');
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
