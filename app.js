'use strict';
const app = document.querySelector('#app');
const restaurants = [
  {name:'Campus Kitchen', meals:[['Dal rice bowl',100],['Paneer roll',120],['Veg pulao',110]]},
  {name:'Dosa House', meals:[['Masala dosa',95],['Idli sambar',80],['Onion uttapam',115]]},
  {name:'Bowl Club', meals:[['Rajma rice',115],['Chole rice',105],['Veg noodles',130]]}
];
const specials = [
  ['Classic cheeseburger',135,'cta-banner.png',0],
  ['Grilled veg sandwich',90,'sandwitch.png',1],
  ['Garden pizza',155,'pizza3.webp',2],
  ['Spicy chicken wings',165,'promo-3.png',0],
  ['Double stack burger',175,'hero-banner.png',2]
];
for(const [name,price,,index] of specials) restaurants[index].meals.push([name,price]);
const slots = [
  {cutoff:'7:15 pm', pickup:'7:45 pm', fallback:'7:50 pm'},
  {cutoff:'7:45 pm', pickup:'8:15 pm', fallback:'8:20 pm'}
];
let vendor, quantity, slot;
const stats={shared:0,regular:0,refunds:0,spent:0};
function dashboard(){
  document.querySelector('#stats').innerHTML =
    row('Your completed orders',stats.shared+stats.regular)+
    row('Shared trips',stats.shared)+row('Regular trips',stats.regular)+
    row('Refund requests',stats.refunds)+row('Your spend on collected meals','₹'+stats.spent)+
    row('Your delivery savings','₹'+stats.shared*27);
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
  document.querySelector('#vendor').textContent=vendor.name;
  const [name,unit] = meal;
  const price=unit*quantity;
  const regular = price+45, drop = price+18;
  const total = shared ? drop : regular;
  const time = shared ? slot.pickup : switched ? slot.fallback : '7:30 pm';
  const amount = row('You paid','₹'+total);
  const pickup = row('Pickup','Main gate')+row('Arrival',time);
  const bill = row(quantity+' × '+name,'₹'+price)+row('Other charges','₹10');
  switch(step){
    case 'bag':
      show('Your bag at 7:10 pm','Your dinner', `<div class="quantity"><button class="secondary" aria-label="Decrease quantity" data-action="minus" ${quantity===1?'disabled':''}>−</button>${quantity}<button class="secondary" aria-label="Increase quantity" data-action="plus" ${quantity===5?'disabled':''}>+</button></div>`+bill+row('Delivery fee','₹35')+
        row('Total','₹'+regular)+'<p>Regular delivery by 7:30 pm. Save ₹27 if you can wait '+(slot===slots[0]?15:45)+' extra minutes.</p>'+
        button('compare','Compare delivery options')+button('menu','Change meal',true)+button('restaurants','Browse restaurants',true));
      break;
    case 'restaurants':
      show('Main gate','Choose a restaurant',restaurants.map((r,i)=>
        button('vendor'+i,r.name+' · from ₹'+Math.min(...r.meals.map(m=>m[1])),true)).join('')+button('bag','Back to bag',true));
      break;
    case 'menu':
      show('Restaurant menu','Choose one meal',vendor.meals.map(([food,cost],i)=>
        button('meal'+i,food+' · ₹'+cost,true)).join(''));
      break;
    case 'compare':
      show('Main gate','Delivery options',row('Regular · 7:30 pm','₹'+regular)+
        row('CampusDrop · '+slot.pickup,'₹'+drop)+row('Orders so far','4 of 5')+
        '<progress max="5" value="4" aria-label="Four of five joined"></progress><p>Join by '+slot.cutoff+'. Others see only the order count.</p>'+
        button('shared','Select CampusDrop')+button('later','Change shared pickup to '+(slot===slots[0]?slots[1]:slots[0]).pickup,true)+button('regular','Select regular',true)+button('bag','Back to bag',true));
      break;
    case 'review':
      show('Review order',shared?'CampusDrop':'Regular delivery',bill+row('Delivery fee',shared?'₹8':'₹35')+
        row('Total','₹'+total)+pickup+(shared?'<p>If fewer than five orders remain at cutoff, choose a refund or pay extra for regular delivery.</p>':'')+
        button('pay','Pay ₹'+total+' in demo')+button('compare','Back to options',true));
      break;
    case 'slot':
      show('Payment complete','5 of 5 orders',amount+row('Cutoff',slot.cutoff)+pickup+
        '<p>Your order fills the slot. Advance the demo clock or simulate another student cancelling.</p>'+
        button('track','Check slot at '+slot.cutoff)+button('cancel','Simulate a cancellation',true));
      break;
    case 'cancel':
      show('Slot cancelled at '+slot.cutoff,'4 of 5 orders',amount+row('New regular arrival',slot.fallback)+
        '<p>No extra charge without your approval.</p>'+button('refund','Request ₹'+drop+' refund')+
        button('switch','Pay ₹27 extra for regular delivery',true));
      break;
    case 'refund':
      stats.refunds++;
      dashboard();
      show('Order cancelled','₹'+drop+' refund requested',row('Refund to','Original method')+
        row('Extra charge','₹0')+'<p>This is a simulated refund.</p>'+button('reset','Start again'));
      break;
    case 'track':
      show(shared?'Slot confirmed':'Regular delivery','On the way',amount+pickup+row('Your bag','CD-05')+
        (shared?'<p>One rider is bringing five labelled bags. Keep your code private until pickup.</p>':'')+
        button('arrive','View arrival alert'));
      break;
    case 'arrive':
      show('Ready at the main gate','Pickup code 4821',row('Bag number','CD-05')+row('Time',time)+
        '<p>Show the code to the rider. For this demo, enter it below to verify the handoff.</p><label>Pickup code<input inputmode="numeric" maxlength="4" autocomplete="off"></label><div role="alert"></div>'+
        button('verify','Confirm collection'));
      break;
    case 'done':
      stats[shared?'shared':'regular']++;
      stats.spent+=total;
      dashboard();
      show('Order complete',shared?'₹27 saved':'Meal collected',row('Regular total','₹'+regular)+amount+
        row('Collected at',time)+button('reset','Try another order'));
  }
}
app.addEventListener('click',event=>{
  const action=event.target.dataset.action;
  if(!action) return;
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
document.querySelector('#reset').onclick=reset;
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
  if(!['slot','cancel','track','arrive'].includes(currentStep)){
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
modal.addEventListener('click',event=>{
  const rect=modal.getBoundingClientRect();
  if(event.target===modal && (event.clientX<rect.left||event.clientX>rect.right||event.clientY<rect.top||event.clientY>rect.bottom)) modal.close();
});
function drawCards(selected){
  const all=selected===-1;
  const choices=specials.map(([name,price,image,index])=>({
    name,price,image,index,item:restaurants[index].meals.findIndex(([n])=>n===name)
  }));
  let html='';
  if(!all){
    const shop=restaurants[selected];
    html='<section class="shop"><h3>'+shop.name+'</h3>'+shop.meals.map(([name,price],j)=>
      '<div class="row"><span>'+name+' · ₹'+price+'</span><button data-shop="'+selected+'" data-item="'+j+'">Order</button></div>').join('')+'</section>';
  } else {
    html=choices.map(({name,price,image,index,item})=>
      '<article><img loading="lazy" src="assets/'+image+'" alt="'+name+'"><small>'+restaurants[index].name+'</small><h3>'+name+'</h3><div class="row"><b>₹'+price+'</b><button data-shop="'+index+'" data-item="'+item+'">Order now</button></div></article>').join('')+
      '<article class="special"><small>Campus Kitchen</small><h3>Dal rice bowl</h3><p>₹118 with shared delivery and all charges included.</p><div class="row"><b>₹100</b><button data-shop="0" data-item="0">Order now</button></div></article>';
  }
  cards.innerHTML=html;
  [...filters.children].forEach((b,i)=>b.setAttribute('aria-pressed',String(i-1===selected)));
}
['Featured',...restaurants.map(r=>r.name)].forEach((name,i)=>{
  const btn=document.createElement('button');
  btn.textContent=name;
  btn.onclick=()=>drawCards(i-1);
  filters.appendChild(btn);
});
cards.onclick=e=>{
  const b=e.target.closest('[data-shop]');
  if(b)choose(Number(b.dataset.shop),Number(b.dataset.item));
};
drawCards(-1);
