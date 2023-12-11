async function getSaveData() {
  const userid = sessionStorage.getItem('userid');
  if (!userid) {
    window.location.href = 'login.html';
  } else {
    const response = await fetch(
        `http://127.0.0.1:5000/save_state/by_userid/${userid}`,
        {method: 'GET'});
    const saveDataResult = await response.json();
    console.log(saveDataResult);
    return saveDataResult;
  }
}

document.addEventListener('DOMContentLoaded', async function() {
  const saveDataString = JSON.stringify(await getSaveData());
  console.log(saveDataString);
  sessionStorage.setItem('saveData', saveDataString);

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

