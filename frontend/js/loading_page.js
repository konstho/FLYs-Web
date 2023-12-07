async function getSaveData() {
  const userid = sessionStorage.getItem('userid');
  if (!userid) {
    window.location.href = 'login.html';
  }
}

document.addEventListener('DOMContentLoaded', function() {
  let loadingBar = document.getElementById('loading-bar');
  let loadingText = document.getElementById('loading-text');

  let progress = 0;
  let interval = setInterval(function() {
    progress += 1;
    loadingBar.style.width = progress + '%';
    loadingText.innerHTML = 'Loading ' + progress + '%';

    if (progress >= 100) {
      clearInterval(interval);
      setTimeout(function() {
        window.location.href = 'game_page.html';
      }, 500);

    }
  }, 28);
});

