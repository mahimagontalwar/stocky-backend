const express = require('express');
const bodyParser = require('body-parser');
const mongoose = require('mongoose');
const routes = require('./routes');

const app = express();
app.use(bodyParser.json());

mongoose.connect('mongodb+srv://mahima:Af6OgMLHyFixPRp7@cluster0.a8wuiyh.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0', { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => console.log("MongoDB connected"))
  .catch(err => console.error(err));

app.use('/', routes);

const PORT = 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
