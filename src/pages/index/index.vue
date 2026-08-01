<template>
  <view class="sample-shell">
    <wd-tag type="primary">ENV-2 工程样板</wd-tag>
    <text class="sample-shell__title">群众端空壳已就绪</text>
    <text class="sample-shell__description">
      仅验证 uni-app、Vue 3、TypeScript、Pinia 与 Wot UI 的构建兼容性。
    </text>
    <wd-button disabled block>未准入任何业务能力</wd-button>
  </view>
</template>

<style lang="scss" scoped>
.sample-shell {
  display: flex;
  flex-direction: column;
  gap: 28rpx;
  box-sizing: border-box;
  width: min(100%, 720rpx);
  margin: 0 auto;
  padding: 96rpx 40rpx;

  &__title {
    font-size: 40rpx;
    font-weight: 600;
  }

  &__description {
    color: #646a73;
    font-size: 28rpx;
    line-height: 1.7;
  }
}
</style>
