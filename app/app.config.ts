export default defineAppConfig({
  ui: {
    colors: {
      primary: 'blue',
      neutral: 'slate'
    },
    // Tighter than the defaults, which are sized for long landing pages.
    pageSection: {
      slots: {
        container: 'py-12 sm:py-16 lg:py-20 gap-8 sm:gap-12',
        title: 'text-2xl sm:text-3xl lg:text-4xl'
      }
    }
  }
})
