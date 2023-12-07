function showSegment(segment) {

  document.getElementById('login').style.display = 'none';
  document.getElementById('register').style.display = 'none';

  document.getElementById(segment).style.display = 'block';
}

let userid;
const loginForm = document.getElementById('login');
const registerForm = document.getElementById('register');

async function loginFormSubmit(event) {
  event.preventDefault();
  const data = new FormData(event.target);
  const response = await fetch('http://127.0.0.1:5000/login',
      {method: 'POST', body: data});
  const result = await response.json();

  if (!response.ok) {
    alert(result['error_message']);
  } else if (response.ok) {
    userid = result['userid'];
    sessionStorage.setItem('userid', userid);
    setTimeout(function() {
      window.location.href = 'main_menu.html';
    }, 500);
  }
}

async function registerFormSubmit(event) {
  event.preventDefault();
  const data = new FormData(event.target);
  const response = await fetch('http://127.0.0.1:5000/register',
      {method: 'POST', body: data});
  const result = await response.json();

  if (!response.ok) {
    alert(result['error_message']);
  } else if (response.ok) {
    userid = result['userid'];
    sessionStorage.setItem('userid', userid);
    setTimeout(function() {
      window.location.href = 'main_menu.html';
    }, 500);
  }
}

loginForm.addEventListener('submit', loginFormSubmit);
registerForm.addEventListener('submit', registerFormSubmit);
