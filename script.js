// Typing animation for the name, then the cursor disappears and the rest of the hero fades in
const name = "David Alli";
const el = document.getElementById('typedName');
let i = 0;

function type(){
  if(i <= name.length){
    el.innerHTML = name.slice(0,i) + '<span class="blink typing-cursor"></span>';
    i++;
    setTimeout(type, 70);
  } else {
    // Typing is done: remove the cursor entirely rather than leaving it blinking
    el.innerHTML = name;
    document.getElementById('tagline').style.animation = 'fadeUp .6s ease forwards';
    document.getElementById('heroCta').style.animation = 'fadeUp .6s ease .15s forwards';
  }
}

window.addEventListener('load', () => setTimeout(type, 300));

// Scroll reveal
const observer = new IntersectionObserver((entries)=>{
  entries.forEach(e=>{ if(e.isIntersecting) e.target.classList.add('in'); });
}, {threshold:0.15});
document.querySelectorAll('.reveal').forEach(el=>observer.observe(el));