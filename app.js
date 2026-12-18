'use strict';
const paymentNote='<p class="payment-note">Simulated payment. No money will be charged.</p>';
const activeSteps=['slot','cancel','confirmCancel','track','arrive'];
const app = document.querySelector('#app');
const restaurants = [
  {name:'Campus Kitchen', meals:[['Dal rice bowl',100,'dal-rice-bowl.webp'],['Paneer roll',120,'paneer-roll.webp'],['Veg pulao',110,'veg-pulao.webp']]},
  {name:'Dosa House', meals:[['Masala dosa',95,'masala-dosa.webp'],['Idli sambar',80,'idli-sambar.webp'],['Onion uttapam',115,'onion-uttapam.webp']]},
  {name:'Bowl Club', meals:[['Rajma rice',115,'rajma-rice.webp'],['Chole rice',105,'chole-rice.webp'],['Veg noodles',130,'veg-noodles.webp']]}
];
const specials = [
  ['Classic cheeseburger',135,'cta-banner.png',0],
  ['Grilled veg sandwich',90,'sandwitch.png',1],
  ['Garden pizza',155,'pizza3.webp',2],
  ['Spicy chicken wings',165,'promo-3.png',0],
  ['Double stack burger',175,'hero-banner.png',2]
];
for(const [name,price,image,index] of specials) restaurants[index].meals.push([name,price,image]);
const slots = [
  {cutoff:'7:15 pm', pickup:'7:45 pm', fallback:'7:50 pm'},
  {cutoff:'7:45 pm', pickup:'8:15 pm', fallback:'8:20 pm'}
];
let vendor, quantity, slot;
const stats={shared:0,regular:0,refunds:0,spent:0};
function dashboard(){
  const count=stats.shared+stats.regular;
  document.querySelector('#metrics').innerHTML =
    [[count,'Orders collected'],['₹'+stats.spent,'Total spent'],['₹'+stats.shared*27,'Delivery savings']]
      .map(([value,label])=>`<div><b>${value}</b>${label}</div>`).join('');
  document.querySelector('#stats').innerHTML =

    row('Shared trips',stats.shared)+row('Regular trips',stats.regular)+
    row('Refund requests',stats.refunds);
}
const row = (label,value) => `<div class="row"><span>${label}</span><b>${value}</b></div>`;
const button = (action,label,secondary=false) =>
  `<button data-action="${action}" class="${secondary?'secondary':''}">${label}</button>`;
let meal, shared, switched, currentStep;
function show(label,title,body){
  app.innerHTML = `<strong>${label}</strong><h2 tabindex="-1">${title}</h2>${body}`;
  app.querySelector('h2').focus({preventScroll:true});
}
function reset(){
  vendor=restaurants[0];
  quantity=1;
  slot=slots[0];
  meal = vendor.meals[0];
  shared = true;
  switched = false;
  render('bag');
}
function render(step){
  currentStep=step;
  const active=activeSteps.includes(step);
  document.querySelector('#bagText').textContent=active?'My order':'My bag';
  document.querySelector('#join').textContent=active?'View order →':'Join for ₹118 →';
  document.querySelector('#order').scrollTop=0;
  const stage=['bag','menu','restaurants'].includes(step)?0:step==='compare'?1:step==='review'?2:3;
  document.querySelector('#steps').innerHTML=['Bag','Delivery','Review','Order'].map((label,i)=>
    `<span class="${i<=stage?'reached':''}" ${i===stage?'aria-current="step"':''}>${label}</span>`).join('');

  document.querySelector('#vendor').textContent=vendor.name;
  const [name,unit] = meal;
  const price=unit*quantity;
  const regular = price+45, drop = price+18;
  const total = shared ? drop : regular;
  const time = shared ? slot.pickup : switched ? slot.fallback : '7:30 pm';
  const wait=slot===slots[0]?15:45;
  const comparison=`<div class="comparison">
    <div>Regular<b>₹${regular}</b>7:30 pm</div>
    <div>CampusDrop<b>₹${drop}</b>${slot.pickup}</div>
    <strong>Save ₹27 for ${wait} extra minutes</strong></div>`;
  const amount = row('You paid','₹'+total);
  const pickup = row('Pickup','Hostel gate')+row('Arrival',time);
  const bill = row(quantity+' × '+name,'₹'+price)+row('Other charges','₹10');
  switch(step){
    case 'bag':
      show('Your Bag',name,
        `<div class="quantity"><button class="secondary" aria-label="Decrease quantity" data-action="minus" ${quantity===1?'disabled':''}>−</button>${quantity}<button class="secondary" aria-label="Increase quantity" data-action="plus" ${quantity===5?'disabled':''}>+</button><b>₹${price}</b></div>`+
        comparison+'<small>Includes ₹10 in other charges and ₹35 or ₹8 for delivery.</small>'+
        button('compare','Compare delivery options')+button('menu','Change meal',true)+button('restaurants','Browse restaurants',true));
      break;
    case 'restaurants':
      show('Hostel gate','Choose a restaurant',restaurants.map((r,i)=>
        button('vendor'+i,r.name+' · from ₹'+Math.min(...r.meals.map(m=>m[1])),true)).join('')+button('bag','Back to bag',true));
      break;
    case 'menu':
      show('Restaurant menu','Choose one meal',vendor.meals.map(([food,cost],i)=>
        button('meal'+i,food+' · ₹'+cost,true)).join(''));
      break;
    case 'compare':
      show('Hostel gate','Delivery options',comparison+
        row('Orders so far','4 of 5')+
        '<progress max="5" value="4" aria-label="Four of five joined"></progress><p>Join by '+slot.cutoff+'. Your payment fills the last place. Other students only see the order count.</p>'+
        button('shared','Join '+slot.pickup+' pickup · ₹'+drop)+
        button('later','Change pickup to '+(slot===slots[0]?slots[1]:slots[0]).pickup,true)+
        button('regular','Regular at 7:30 pm · ₹'+regular,true)+button('bag','Back to bag',true));
      break;
    case 'review':
      show('Review order',shared?'CampusDrop':'Regular delivery',bill+row('Delivery fee',shared?'₹8':'₹35')+
        row('Total','₹'+total)+pickup+(shared?'<p>If fewer than five orders remain at cutoff, choose a refund or pay extra for regular delivery.</p>':'')+
        paymentNote+button('pay','Pay ₹'+total)+button('compare','Back to options',true));
      break;
    case 'slot':
      show('Payment complete','5 of 5 orders','<progress max="5" value="5" aria-label="Slot full"></progress>'+amount+row('Cutoff',slot.cutoff)+pickup+
        '<p>Your order fills the last place. The restaurant will confirm the group at the cutoff.</p>'+
        button('track','Check slot at '+slot.cutoff)+button('confirmCancel','Cancel Order',true)+
        button('cancel','What if another student cancels?',true));
      break;
    case 'confirmCancel':
      show('Hostel gate','Cancel your order?',row(name,'₹'+total)+
        '<p>You’ll leave the shared pickup and request a full refund. This applies only to your meal.</p>'+
        button('refund','Cancel and request ₹'+total+' refund')+button('slot','Keep my order',true));
      break;
    case 'cancel':
      show('Slot cancelled at '+slot.cutoff,'4 of 5 orders',amount+row('New regular arrival',slot.fallback)+
        '<p>Another student left the group. Choose a refund or switch to regular delivery.</p>'+paymentNote+button('refund','Request ₹'+drop+' refund')+
        button('switch','Pay ₹27 extra for regular delivery',true));
      break;
    case 'refund':
      stats.refunds++;
      dashboard();
      show('Order cancelled','₹'+drop+' refund requested',row('Refund to','Original method')+
        row('Extra charge','₹0')+'<p>This is a simulated refund.</p>'+button('reset','Start again'));
      break;
    case 'track':
      show(shared?'Slot confirmed':'Regular delivery','On the way',`<div class="route"><img src="assets/delivery-boy.svg" alt=""><b>${vendor.name}</b><b>Hostel gate</b></div>`+amount+pickup+row('Your bag','CD-05')+
        (shared?'<p>One rider is bringing five labelled bags. Keep your code private until pickup.</p>':'')+
        button('arrive','Track Order'));
      break;
    case 'arrive':
      show('Ready at the hostel gate','Pickup code 4821',row('Bag number','CD-05')+row('Time',time)+
        '<p>Enter your pickup code to confirm you received the correct bag.</p><label>Pickup code<input inputmode="numeric" maxlength="4" autocomplete="off"></label><div role="alert"></div>'+
        button('verify','Confirm collection'));
      break;
    case 'done':
      stats[shared?'shared':'regular']++;
      stats.spent+=total;
      dashboard();
      show('Order complete',shared?'₹27 saved':'Meal collected',row('Regular total','₹'+regular)+amount+
        row('Collected at',time)+button('savings','View my savings')+button('reset','Order again',true));
  }
}
app.addEventListener('click',event=>{
  const action=event.target.dataset.action;
  if(!action) return;
  if(action==='savings'){
    modal.close();
    document.querySelector('#summary').scrollIntoView();
    return;
  }
  if(action==='reset') return reset();
  if(action==='plus'||action==='minus'){
    quantity=Math.max(1,Math.min(5,quantity+(action==='plus'?1:-1)));
    return render('bag');
  }
  if(action==='later'){
    slot=slot===slots[0]?slots[1]:slots[0];
    return render('compare');
  }
  if(action.startsWith('vendor')){
    vendor=restaurants[Number(action.slice(6))];
    quantity=1;
    return render('menu');
  }
  if(action.startsWith('meal')){
    meal=vendor.meals[Number(action.slice(4))];
    return render('bag');
  }
  if(action==='shared'||action==='regular'){
    shared=action==='shared';
    return render('review');
  }
  if(action==='pay') return render(shared?'slot':'track');
  if(action==='switch'){
    switched=true;
    shared=false;
    return render('track');
  }
  if(action==='verify'){
    if(app.querySelector('input').value==='4821') return render('done');
    app.querySelector('[role=alert]').textContent='Incorrect code. Check the pickup alert and try again.';
    return;
  }
  render(action);
});
reset();
dashboard();

const modal=document.querySelector('#order');
const filters=document.querySelector('#filters');
const cards=document.querySelector('#cards');
const nav=document.querySelector('#links');
const toggle=document.querySelector('#toggle');
function menuToggle(visible){
  nav.classList.toggle('visible',visible);
  toggle.setAttribute('aria-expanded',String(visible));
}
toggle.onclick=()=>menuToggle(!nav.classList.contains('visible'));
nav.onclick=()=>menuToggle(false);
document.addEventListener('keydown',e=>{if(e.key==='Escape')menuToggle(false)});
function openBag(){
  menuToggle(false);
  modal.showModal();
  modal.scrollTop=0;
}
function choose(r,m){
  // Reopen a paid order instead of discarding it when the dialog is closed.
  if(!activeSteps.includes(currentStep)){
    reset();
    vendor=restaurants[r];
    meal=vendor.meals[m];
    render('bag');
  }
  openBag();
}
document.querySelector('#close').onclick=()=>modal.close();
document.querySelector('#open').onclick=openBag;
document.querySelector('#quick').onclick=()=>choose(0,0);
document.querySelector('#join').onclick=()=>{
  choose(0,0);
  if(currentStep==='bag')render('compare');
};
modal.addEventListener('click',event=>{
  const rect=modal.getBoundingClientRect();
  if(event.target===modal && (event.clientX<rect.left||event.clientX>rect.right||event.clientY<rect.top||event.clientY>rect.bottom)) modal.close();
});
const search=document.querySelector('#search');
const budget=document.querySelector('#budget');
const veg=document.querySelector('#veg');
let selected=-2;
const menu=restaurants.flatMap((shop,index)=>shop.meals.map(([name,price,image],item)=>{
  const special=specials.some(s=>s[0]===name);
  return {name,price,index,item,image,special,restaurant:shop.name,
    vegetarian:!['Classic cheeseburger','Spicy chicken wings','Double stack burger'].includes(name)};
}));

function drawCards(){
  const query=search.value.trim().toLowerCase();
  const featured=selected===-2;
  const matches=menu.filter(d=>
    (selected<0||d.index===selected)&&(!featured||d.special||d.name==='Dal rice bowl')&&
    (d.name+' '+d.restaurant).toLowerCase().includes(query)&&
    (!veg.checked||d.vegetarian)&&d.price+18<=Number(budget.value));
  document.querySelector('#note').textContent=matches.length+(matches.length===1?' dish':' dishes')+' · Shared prices include all fees. Crossed-out prices show regular delivery.';
  if(selected<=-1)matches.sort((a,b)=>Number(b.special)-Number(a.special));
  cards.classList.toggle('shop',selected>=0);
  cards.innerHTML=matches.map(({name,price,index,item,image,restaurant,vegetarian})=>
    `<article>
      <img loading="lazy" src="assets/${image}" alt="${name}">
      <small>${restaurant} / ${vegetarian?'Veg':'Non-veg'}</small>
      <h3>${name}</h3>
      <div class="row"><div><b>₹${price+18}</b> <s>₹${price+45}</s><small>Shared pickup</small></div>
      <button data-shop="${index}" data-item="${item}" aria-label="Order ${name}">Order now</button></div>
    </article>`).join('')||'<div class="empty">No dishes match your filters. <button id="clear">Show all dishes</button></div>';
  [...filters.children].forEach((b,i)=>b.setAttribute('aria-pressed',String(i-2===selected)));
}
['Featured','All dishes',...restaurants.map(r=>r.name)].forEach((name,i)=>{
  const btn=document.createElement('button');
  btn.textContent=name;
  btn.onclick=()=>{selected=i-2;drawCards()};
  filters.appendChild(btn);
});
search.oninput=budget.onchange=veg.onchange=()=>{
  if(selected===-2) selected=-1;
  drawCards();
};
cards.onclick=e=>{
  if(e.target.id==='clear'){
    search.value=''; budget.value='500'; veg.checked=false; selected=-1;
    drawCards();return;
  }
  const b=e.target.closest('[data-shop]');
  if(b)choose(Number(b.dataset.shop),Number(b.dataset.item));
};
drawCards();
