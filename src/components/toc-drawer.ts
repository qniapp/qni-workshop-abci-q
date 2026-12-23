// Mobile table-of-contents drawer (matches qni-tutorial-webgpu/src/components/toc-drawer.ts).
const drawer = document.querySelector<HTMLDialogElement>('#toc-drawer')
const openButton = document.querySelector<HTMLButtonElement>('.toc-open')

if (drawer && openButton) {
  openButton.addEventListener('click', () => {
    drawer.showModal()
    openButton.setAttribute('aria-expanded', 'true')
  })
  drawer.addEventListener('close', () => openButton.setAttribute('aria-expanded', 'false'))
  drawer.addEventListener('click', event => {
    if (event.target === drawer) drawer.close()
  })
  drawer.querySelector('.toc-close')?.addEventListener('click', () => drawer.close())
  matchMedia('(min-width: 860px)').addEventListener('change', event => {
    if (event.matches && drawer.open) drawer.close()
  })
}
