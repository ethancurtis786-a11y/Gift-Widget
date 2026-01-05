export default function handler(req, res) {
  res.status(200).json({
    recommendations: [
      {
        title: "Adidas FIFA Quality Match Ball",
        price: 39.99,
        image: "https://cdn.shopify.com/s/files/1/0606/7468/4392/products/adidas-ball.jpg",
        productUrl: "https://soccerworldcentral.com/collections/balls",
        variantId: 123456789,
        reason: "Perfect match ball under $60 for any level of player."
      },
      {
        title: "Nike Mercurial Shin Guards",
        price: 24.99,
        image: "https://cdn.shopify.com/s/files/1/0606/7468/4392/products/nike-shin.jpg",
        productUrl: "https://soccerworldcentral.com/collections/shin-guards",
        variantId: 987654321,
        reason: "Lightweight protection — great add‑on gift."
      }
    ]
  });
}
