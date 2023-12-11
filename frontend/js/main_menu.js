function showLeaderboard() {
  document.getElementById('leaderboard-content').style.display = 'block';
  hideButtons();
}

function hideButtons() {
  let buttons = document.getElementsByClassName('button');
  for (let i = 0; i < buttons.length; i++) {
    buttons[i].style.display = 'none';
  }
}