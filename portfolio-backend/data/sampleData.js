const Stock = require('../models/Stock');

const sampleStocks = [
  // Banking & Financial Services
  new Stock({
    id: '1',
    particulars: 'HDFC Bank',
    purchasePrice: 1490,
    quantity: 50,
    exchange: 'HDFCBANK',
    sector: 'Banking',
    peRatio: 18.5,
    latestEarnings: 69181
  }),
  
  new Stock({
    id: '2',
    particulars: 'ICICI Bank',
    purchasePrice: 1100,
    quantity: 40,
    exchange: 'ICICIBANK',
    sector: 'Banking',
    peRatio: 16.2,
    latestEarnings: 47368
  }),

  new Stock({
    id: '3',
    particulars: 'State Bank of India',
    purchasePrice: 750,
    quantity: 60,
    exchange: 'SBIN',
    sector: 'Banking',
    peRatio: 12.8,
    latestEarnings: 61077
  }),

  new Stock({
    id: '4',
    particulars: 'Bajaj Finance',
    purchasePrice: 6466,
    quantity: 15,
    exchange: 'BAJFINANCE',
    sector: 'NBFC',
    peRatio: 28.4,
    latestEarnings: 15375
  }),

  // IT Sector
  new Stock({
    id: '5',
    particulars: 'Tata Consultancy Services',
    purchasePrice: 3800,
    quantity: 25,
    exchange: 'TCS',
    sector: 'IT Services',
    peRatio: 23.1,
    latestEarnings: 42867
  }),

  new Stock({
    id: '6',
    particulars: 'Infosys',
    purchasePrice: 1650,
    quantity: 35,
    exchange: 'INFY',
    sector: 'IT Services',
    peRatio: 23.2,
    latestEarnings: 24095
  }),

  new Stock({
    id: '7',
    particulars: 'Wipro',
    purchasePrice: 450,
    quantity: 80,
    exchange: 'WIPRO',
    sector: 'IT Services',
    peRatio: 19.8,
    latestEarnings: 12543
  }),

  // Consumer Goods
  new Stock({
    id: '8',
    particulars: 'Hindustan Unilever',
    purchasePrice: 2400,
    quantity: 20,
    exchange: 'HINDUNILVR',
    sector: 'FMCG',
    peRatio: 58.2,
    latestEarnings: 9196
  }),

  new Stock({
    id: '9',
    particulars: 'ITC',
    purchasePrice: 420,
    quantity: 100,
    exchange: 'ITC',
    sector: 'FMCG',
    peRatio: 28.5,
    latestEarnings: 18063
  }),

  // Oil & Gas
  new Stock({
    id: '10',
    particulars: 'Reliance Industries',
    purchasePrice: 2650,
    quantity: 18,
    exchange: 'RELIANCE',
    sector: 'Oil & Gas',
    peRatio: 22.1,
    latestEarnings: 79410
  }),

  // Power
  new Stock({
    id: '11',
    particulars: 'NTPC',
    purchasePrice: 350,
    quantity: 80,
    exchange: 'NTPC',
    sector: 'Power',
    peRatio: 13.6,
    latestEarnings: 18814
  }),

  // Telecom
  new Stock({
    id: '12',
    particulars: 'Bharti Airtel',
    purchasePrice: 1200,
    quantity: 25,
    exchange: 'BHARTIARTL',
    sector: 'Telecom',
    peRatio: 45.2,
    latestEarnings: 7445
  }),

  // Automotive
  new Stock({
    id: '13',
    particulars: 'Tata Motors',
    purchasePrice: 950,
    quantity: 45,
    exchange: 'TATAMOTORS',
    sector: 'Automotive',
    peRatio: 8.9,
    latestEarnings: 31063
  }),

  // Metals
  new Stock({
    id: '14',
    particulars: 'Tata Steel',
    purchasePrice: 140,
    quantity: 200,
    exchange: 'TATASTEEL',
    sector: 'Metals',
    peRatio: 15.2,
    latestEarnings: 7749
  }),

  // Oil & Gas
  new Stock({
    id: '15',
    particulars: 'ONGC',
    purchasePrice: 220,
    quantity: 150,
    exchange: 'ONGC',
    sector: 'Oil & Gas',
    peRatio: 7.8,
    latestEarnings: 56262
  }),

  // Cement
  new Stock({
    id: '16',
    particulars: 'UltraTech Cement',
    purchasePrice: 9500,
    quantity: 3,
    exchange: 'ULTRACEMCO',
    sector: 'Cement',
    peRatio: 56.9,
    latestEarnings: 7154
  }),

  // Retail
  new Stock({
    id: '17',
    particulars: 'Avenue Supermarts (DMart)',
    purchasePrice: 4200,
    quantity: 12,
    exchange: 'DMART',
    sector: 'Retail',
    peRatio: 113.3,
    latestEarnings: 2475
  })
];

module.exports = sampleStocks;