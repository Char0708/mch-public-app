<template>
  <slot />
</template>

<style lang="scss">
page {
  --color-bg-canvas: #f7f8fa;
  --color-surface: #ffffff;
  --color-text-primary: #252832;
  --color-text-secondary: #737782;
  --color-border-subtle: #eceef2;
  --color-brand-coral: #f47767;
  --color-brand-coral-strong: #df6254;
  --color-brand-peach: #fff0e7;
  --color-accent-purple: #7066d9;
  --color-accent-indigo: #645ec9;
  --color-error: #c84f44;
  --color-focus: rgba(112, 102, 217, 0.28);
  --wot-button-primary-bg: var(--color-brand-coral);
  --wot-button-primary-bg-active: var(--color-brand-coral-strong);
  --wot-card-bg: var(--color-surface);
  --wot-card-border-color: var(--color-border-subtle);
  --wot-card-radius: 14px;
  --wot-card-shadow: 0 4px 18px rgba(49, 40, 35, 0.07), 0 1px 2px rgba(49, 40, 35, 0.04);
  --wot-card-margin-horizontal: 0px;
  --wot-card-margin-bottom: 10px;
  --wot-card-title-color: var(--color-text-primary);
  --wot-card-title-font-size: 17px;
  --wot-card-title-font-weight: 700;
  --wot-card-title-padding: 14px 16px;
  --wot-card-content-color: var(--color-text-secondary);
  --wot-card-content-font-size: 14px;
  --wot-card-content-padding: 14px 16px 16px;
  --wot-card-content-border-color: var(--color-border-subtle);
  --wot-cell-padding: 13px 0;
  --wot-input-bg: #fbfbfc;
  min-height: 100%;
  background: var(--color-bg-canvas);
  color: var(--color-text-primary);
  font-family: "PingFang SC", "Microsoft YaHei", "Noto Sans SC", system-ui, sans-serif;
}

button,
input,
textarea {
  font: inherit;
}

body::after {
  background-image: none !important;
  animation: none !important;
}

.page-shell {
  box-sizing: border-box;
  width: 100%;
  max-width: 430px;
  min-height: 100vh;
  margin: 0 auto;
  padding: 18px 14px 48px;
}

.page-hero {
  padding: 10px 2px 22px;
}

.page-title {
  display: block;
  margin-top: 8px;
  font-size: 28px;
  font-weight: 760;
  line-height: 1.28;
}

.page-subtitle {
  display: block;
  margin-top: 8px;
  color: var(--color-text-secondary);
  font-size: 14px;
  line-height: 1.7;
}

.surface {
  margin-bottom: 10px;
  padding: 16px;
  border: 1px solid var(--color-border-subtle);
  border-radius: 14px;
  background: var(--color-surface);
  box-shadow: 0 4px 18px rgba(49, 40, 35, 0.07), 0 1px 2px rgba(49, 40, 35, 0.04);
}

.surface-title {
  display: block;
  margin-bottom: 12px;
  font-size: 17px;
  font-weight: 700;
  line-height: 1.4;
}

.field {
  margin-bottom: 20px;
}

.field__label {
  display: block;
  margin-bottom: 8px;
  color: var(--color-text-primary);
  font-size: 14px;
  font-weight: 650;
}

.field__hint {
  display: block;
  margin-top: 7px;
  color: var(--color-text-secondary);
  font-size: 12px;
  line-height: 1.55;
}

.form-input {
  box-sizing: border-box;
  min-height: 46px;
  padding: 0 12px;
  border: 1px solid var(--color-border-subtle);
  border-radius: 12px;
  background: #fbfbfc;
}

.button-row {
  display: flex;
  gap: 10px;
  margin-top: 16px;
}

.button-row > * {
  flex: 1;
}

.inline-alert {
  margin: 14px 0;
  padding: 12px 13px;
  border: 1px solid #f1c7c2;
  border-radius: 12px;
  background: #fff7f5;
  color: var(--color-error);
  font-size: 13px;
  line-height: 1.6;
}

.inline-note {
  color: var(--color-text-secondary);
  font-size: 13px;
  line-height: 1.6;
}

.empty-state,
.loading-state {
  padding: 28px 14px;
  color: var(--color-text-secondary);
  font-size: 14px;
  line-height: 1.6;
  text-align: center;
}

.loading-state .wd-loading {
  margin-bottom: 10px;
}

.public-card {
  overflow: hidden;
}

.icon-chip {
  display: grid;
  flex: 0 0 44px;
  width: 44px;
  height: 44px;
  border-radius: 13px;
  background: var(--color-brand-peach);
  color: var(--color-brand-coral-strong);
  place-items: center;
}

.icon-chip--purple {
  background: #f0efff;
  color: var(--color-accent-purple);
}

.wd-button:focus-visible,
.wd-cell:focus-visible,
.form-input:focus-within {
  outline: 3px solid var(--color-focus);
  outline-offset: 2px;
}

@media (max-width: 359px) {
  .page-shell {
    padding-right: 10px;
    padding-left: 10px;
  }

  .page-title {
    font-size: 26px;
  }
}

@media (min-width: 420px) {
  .page-shell {
    padding-right: 17px;
    padding-left: 17px;
  }
}

@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    scroll-behavior: auto !important;
    transition-duration: 0.01ms !important;
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
  }
}
</style>
