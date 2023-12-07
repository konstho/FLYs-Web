function checkAnswer(answer) {
  alert('Valitsit vastauksen ' + answer);

  var nextQuestion = confirm('Haluatko siirtyä seuraavaan kysymykseen?');

  if (nextQuestion) {

    alert('Näytä seuraava kysymys tässä!');
  } else {

    alert('Kiitos osallistumisestasi!');
  }
}