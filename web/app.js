const year = document.querySelector("#year");
const entryForm = document.querySelector("#entry-form");
const nicknameInput = document.querySelector("#nickname");
const entryMessage = document.querySelector("#entry-message");
const roomMessage = document.querySelector("#room-message");

if (year) year.textContent = new Date().getFullYear();

entryForm?.addEventListener("submit", (event) => {
  event.preventDefault();
  const nickname = nicknameInput?.value.trim() ?? "";
  if (nickname.length < 2) {
    entryMessage.textContent = "Inserisci un nickname di almeno 2 caratteri.";
    nicknameInput?.focus();
    return;
  }
  entryMessage.textContent = `Ciao ${nickname}! Questa è solo un'anteprima locale: l'accesso alle chat sarà attivato quando il server sarà pronto.`;
});

document.querySelectorAll("[data-room]").forEach((button) => {
  button.addEventListener("click", () => {
    const room = button.getAttribute("data-room");
    roomMessage.textContent = `Hai selezionato: ${room}. La stanza sarà collegata al servizio online in una prossima fase.`;
  });
});
