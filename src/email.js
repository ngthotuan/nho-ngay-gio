// Shows the contact address when a person asks for it.
document.querySelectorAll('.hien-email').forEach((button) => {
  button.addEventListener('click', () => {
    const address = atob(button.dataset.thuTu.split('').reverse().join(''));
    const link = document.createElement('a');
    link.href = `mailto:${address}`;
    link.textContent = address;
    button.replaceWith(link);
    link.focus();
  });
});
