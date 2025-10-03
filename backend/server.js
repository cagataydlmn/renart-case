const express = require("express");
let products = require("./data.js");
const cors = require("cors");
let server = express();

server.use(express.json());
server.use(cors()); 
const port = process.env.port ||4000;
async function getGoldPrice() {
  try {
    const response = await fetch(
      "https://api.metalpriceapi.com/v1/latest?api_key=47df39d75128db87820c761db1aa5087&base=USD&currencies=EUR,XAU,XAG"
    );
    const data = await response.json();
    return data.rates.USDXAU / 31.1035;
  } catch (error) {
    console.log('Altın fiyatı çekilirken hata:', error);
    return 1; // API çalışmazsa sabit değer
  }
}

function calculateProductPrices(goldPricePerGram) {
  return products.map(product => {
    const price = (product.popularityScore + 1) * product.weight * goldPricePerGram;
    
    return {
      ...product,
      price: Math.round(price * 100) / 100 // ondalık kısım fazla uzun olmasın
    };
  });
}

server.get('/', async (req, res) => {
  try {
    const goldPrice = await getGoldPrice();
    let productsWithPrices = calculateProductPrices(goldPrice);
    
    const { minPrice, maxPrice, minPopularity, maxPopularity } = req.query;
    
    if (minPrice) {
      productsWithPrices = productsWithPrices.filter(product => 
        product.price >= parseFloat(minPrice)
      );
    }
    
    if (maxPrice) {
      productsWithPrices = productsWithPrices.filter(product => 
        product.price <= parseFloat(maxPrice)
      );
    }
    
    if (minPopularity) {
      productsWithPrices = productsWithPrices.filter(product => 
        product.popularityScore >= parseFloat(minPopularity)
      );
    }
    
    if (maxPopularity) {
      productsWithPrices = productsWithPrices.filter(product => 
        product.popularityScore <= parseFloat(maxPopularity)
      );
    }
    
    res.status(200).json(productsWithPrices);
  } catch (error) {
    console.error('Hata:', error);
    res.status(500).json({
      error: "Ürünler getirilirken hata oluştu"
    });
  }
});

server.listen(port, () => {
  console.log("Server is running on port 4000");
});