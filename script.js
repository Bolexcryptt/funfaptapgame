const homeScreen=document.getElementById("homeScreen");
const gameScreen=document.getElementById("gameScreen");
const gameOverScreen=document.getElementById("gameOverScreen");
const startBtn=document.getElementById("startBtn");
const restartBtn=document.getElementById("restartBtn");
const scoreEl=document.getElementById("score");
const finalScoreEl=document.getElementById("finalScore");
const gameArea=document.getElementById("gameArea");
const livesDisplay=document.getElementById("livesDisplay");
const difficultySelect=document.getElementById("difficulty");
let score=0,lives=3,selectedTheme="theme1.png",gameInterval,spawnSpeed=1000,bombCount=3,characterDuration=1000,characterPoints=1,giftCollected=false

const tapSound = new Audio("tap.wav");
const bombSound = new Audio("bomb.wav");

function showScreen(s){homeScreen.classList.remove("active");gameScreen.classList.remove("active");gameOverScreen.classList.remove("active");s.classList.add("active");}
function displayLives(){livesDisplay.innerHTML="";for(let i=0;i<lives;i++){const img=document.createElement("img");img.src="ive.png";img.className="life-icon";livesDisplay.appendChild(img);}}

const themeCards=document.querySelectorAll(".theme-card");themeCards.forEach(card=>{card.addEventListener("click",()=>{themeCards.forEach(c=>c.classList.remove("active"));card.classList.add("active");selectedTheme=card.dataset.bg;});});

startBtn.addEventListener("click",()=>{score=0;lives=3;scoreEl.textContent=score;displayLives();const d=difficultySelect.value;if(d==="easy"){spawnSpeed=1200;bombCount=2;characterDuration=1000;characterPoints=1;}if(d==="medium"){spawnSpeed=900;bombCount=3;characterDuration=800;characterPoints=2;}if(d==="hard"){spawnSpeed=600;bombCount=5;characterDuration=500;characterPoints=3;}gameScreen.style.backgroundImage=`url(${selectedTheme})`;showScreen(gameScreen);startGame();});

restartBtn.addEventListener("click",()=>{showScreen(homeScreen);});

function startGame(){gameInterval=setInterval(spawnObjects,spawnSpeed);}

function spawnObjects(){spawnCharacter();for(let i=0;i<bombCount;i++)spawnBomb();if(!giftCollected&&score>=30)spawnGift();}

function randomPosition(){const r=gameArea.getBoundingClientRect();const x=Math.random()*(r.width-60);const y=Math.random()*(r.height-60);return{x:Math.max(0,x),y:Math.max(0,y)};}

function spawnCharacter(){const c=document.createElement("img");c.src="character.png";c.className="item coin";const p=randomPosition();c.style.left=p.x+"px";c.style.top=p.y+"px";c.onclick=()=>{tapSound.play();score+=characterPoints;scoreEl.textContent=score;c.remove();};gameArea.appendChild(c);setTimeout(()=>c.remove(),characterDuration);}

function spawnBomb(){const b=document.createElement("img");b.src="bomb.png";b.className="item bomb";const p=randomPosition();b.style.left=p.x+"px";b.style.top=p.y+"px";b.onclick=()=>{bombSound.play();lives--;displayLives();b.remove();if(lives<=0)gameOver();};gameArea.appendChild(b);setTimeout(()=>b.remove(),1500);}

function spawnGift(){const g=document.createElement("img");g.src="gift.png";g.className="item gift";const p=randomPosition();g.style.left=p.x+"px";g.style.top=p.y+"px";g.onclick=()=>{score+=20;scoreEl.textContent=score;giftCollected=true;g.remove();};gameArea.appendChild(g);setTimeout(()=>g.remove(),1500);}

function gameOver(){clearInterval(gameInterval);finalScoreEl.textContent=score;showScreen(gameOverScreen);}