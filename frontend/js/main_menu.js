let userid = sessionStorage.getItem('userid');
let existingSave;

async function checkForSave(userid) {
  const response = await fetch(
      `http://127.0.0.1:5000/save_state/by_userid/${userid}`, {method: 'GET'});
  const result = await response.json();
  if (!response.ok) {
    alert(result['error_message']);
  } else if (response.ok) {
    if (result['total_guesses'] > 0 || result["airport_ident"]) {
      existingSave = true;
      return existingSave;
    } else if (result['total_guesses'] === 0 && result["airport_ident"] == null ) {
      existingSave = false;
      return existingSave;
    }
  }
}

async function showContinueButton(existingSave) {
  const continueButton = document.getElementById('continue-game-button');
  if (existingSave) {
    continueButton.style.display = 'inline-block';
  } else if (!existingSave) {
    continueButton.style.display = 'none';
  }
}

async function resetUserDataIfExists(existingSave) {
  userid = sessionStorage.getItem('userid');
  if (existingSave) {
    const response = await fetch(`http://127.0.0.1:5000/reset_user_data/by_userid/${userid}`, {method: "PATCH"});
    const result = await response.json()
    if (!response.ok) {
      alert(result["error_message"])
    }
  }
  window.location.href = "./loading_page.html"
}

async function exit() {
  sessionStorage.clear();
}

document.addEventListener('DOMContentLoaded', async function() {
  existingSave = await checkForSave(userid);
  await showContinueButton(existingSave);
  document.getElementById("new-game-button").addEventListener("click",() => resetUserDataIfExists(existingSave))
});

