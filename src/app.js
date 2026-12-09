const express = require('express')
const cors = require('cors');
const authRoute = require('../src/routes/auth.route')
const propertyRoute = require('../src/routes/property.route')
const userRoute=require('./routes/user.route')
const messageRoute=require('./routes/message.route')
const cookieParser = require('cookie-parser')
const app = express()

app.use(express.json())
app.use(cookieParser())
app.use(cors({
  origin: 'https://real-estate-property-management-app.vercel.app/', // Aapke React/Vite frontend ka actual URL
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'], // Jo HTTP methods aap allow karna chahte hain
  credentials: true // Agar aap frontend se cookies ya headers bhejna chahte hain
}));

app.use("/api/auth", authRoute);
app.use('/api/property', propertyRoute)
app.use('/api/user/',userRoute)
app.use('/api/message/',messageRoute)

module.exports = app