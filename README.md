# CampusDrop

Hungry Hackers, ABV-IIITM Gwalior. Student prototype for Swiggy Food for Thought 2.0.

Open index.html in a recent browser. The demo runs offline without a build, account or API key. It uses plain HTML, CSS and JavaScript.

## Walkthrough

1. Keep the dal rice bowl or browse three restaurants. Set the quantity from one to five. Compare regular delivery and the shared pickup.
2. Pick either the 7:45 pm or 8:15 pm slot and simulate payment. The default meal costs ₹118 with a shared delivery and ₹145 with regular delivery.
3. Check the slot at the cutoff. Open the arrival alert and enter 4821 to simulate the rider confirming collection.
4. Restart and simulate a cancellation after payment. Request a refund or explicitly approve ₹27 extra for regular delivery.

Expand the session dashboard below the order panel to see completed trips, spend, delivery savings and refund requests. Restart demo clears only the current order.

All restaurant data, prices, slot counts, times, codes and payments are illustrative. No real orders, Swiggy MCP calls, identity verification or payment processing occur. Reloading clears the demo.

## Tests

Use Node.js 20 or later. Run npm install and then npm test. The jsdom tests exercise the checkout and cancellation paths, including an incorrect pickup code.
