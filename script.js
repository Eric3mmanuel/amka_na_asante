const menuButton=document.querySelector(".menu-toggle");
const nav=document.querySelector(".nav");
menuButton.addEventListener("click",()=>{const open=menuButton.getAttribute("aria-expanded")==="true";menuButton.setAttribute("aria-expanded",String(!open));nav.classList.toggle("open",!open);});
nav.querySelectorAll("a").forEach(link=>link.addEventListener("click",()=>{nav.classList.remove("open");menuButton.setAttribute("aria-expanded","false");}));
document.querySelector("#year").textContent=new Date().getFullYear();
const revealItems=document.querySelectorAll(".reveal");
if("IntersectionObserver" in window){const observer=new IntersectionObserver(entries=>{entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add("visible");observer.unobserve(entry.target);}});},{threshold:.13});revealItems.forEach(item=>observer.observe(item));}else{revealItems.forEach(item=>item.classList.add("visible"));}
const rows=document.querySelectorAll(".programme-row");
rows.forEach(row=>{row.setAttribute("tabindex","0");row.addEventListener("keydown",event=>{if(event.key==="Enter"||event.key===" "){event.preventDefault();document.querySelector("#connect").scrollIntoView({behavior:"smooth"});}});});
