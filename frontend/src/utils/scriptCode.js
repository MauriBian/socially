export const scriptCode = (assistantId) => `
<div id="widget-container"></div>
<script src="https://widget-sinergia-innovacion.vercel.app/super-widget.js"></script>
<script>
  SuperWidget.createWidget('#widget-container', {
    assistantId: '${assistantId}',
  });
</script>
`