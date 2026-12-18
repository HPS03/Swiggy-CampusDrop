# CampusDrop

Hungry Hackers, ABV-IIITM Gwalior. Student prototype for Swiggy Food for Thought 2.0.

[Open the live CampusDrop prototype](https://swiggy-campusdrop.vercel.app/)

CampusDrop lets students pay separately and share one delivery to the same hostel gate. In the sample order, a dal rice bowl costs ₹118 for shared pickup at 7:45 pm or ₹145 for regular delivery at 7:30 pm. Both dinner slots use the hostel gate. Campus rules move pickups to the college main gate after 10 pm.

[![CampusDrop homepage showing the ₹118 pickup offer, cutoff time and four of five orders filled](docs/homepage.jpg)](https://swiggy-campusdrop.vercel.app/)

<details>
<summary>See the menu and how shared pickup works</summary>

![Menu with restaurant, budget and vegetarian filters and the 7:45 pm pickup slot](docs/menu.webp)

![How students pay separately, join a group and collect their meals at the gate](docs/how-it-works.webp)

</details>

## Run locally

Open `index.html` in a recent browser. The demo runs offline without a build, account or API key. It uses plain HTML, CSS and JavaScript.

## Walkthrough

1. Click "Order for ₹118" to open the demo. Menu prices include fees for one meal. Use the budget and vegetarian filters to narrow the list. Keep the dal rice bowl or browse three restaurants. Set the quantity from one to five. Compare regular delivery and the shared pickup.
2. Pick either the 7:45 pm or 8:15 pm slot and simulate payment. The default meal costs ₹118 with a shared delivery and ₹145 with regular delivery.
3. Check the slot at the cutoff. Select Track Order and enter 4821 to simulate the rider confirming collection.
4. After a shared payment, use Cancel Order to request a refund or keep your order. Choose “What if another student cancels?” to see what happens when fewer than five orders remain and select a refund or a ₹27 upgrade.

Open My savings to see completed trips, spend, delivery savings and refund requests. Use Order again after collection to start a fresh bag.

All restaurant data, prices, slot counts, times, codes and payments are illustrative. No real orders, Swiggy MCP calls, identity verification or payment processing occur. Reloading clears the demo.

## Tests

Use Node.js 20 or later. Run npm install and then npm test. The jsdom tests exercise the checkout and cancellation paths, including an incorrect pickup code.

## Frontend
The featured dishes use supplied artwork from the Hungry Hub restaurant website archive. The restaurants and pricing are fictional. The local font licences are included in assets. Keep index.html, style.css, app.js and assets together. This is a static site, with no build command.
