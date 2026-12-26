import { mount } from "@vue/test-utils";
import { createPinia } from "pinia";
import { createI18n } from "vue-i18n";
import { expect, it, vi } from "vitest";
import zhCN from "@/i18n/locales/zh-CN.json";
import { useUserStore } from "@/stores/user";
import Favorites from "./Favorites.vue";

const push = vi.hoisted(() => vi.fn());
vi.mock("vue-router", () => ({
  useRoute: () => ({ name: "favorites", query: { tab: "playlist" } }),
  useRouter: () => ({ push }),
}));
vi.mock("@/components/list/CoverList.vue", () => ({
  default: {
    props: ["items"],
    emits: ["click"],
    template: `<button v-for="item in items" :key="item.id" @click="$emit('click', item)">{{ item.title }} {{ item.subtitle }}</button>`,
  },
}));

it("头像进入歌单页能看到自建和收藏，红心单独展示，点击自建打开网易云歌单", async () => {
  const pinia = createPinia();
  const user = useUserStore(pinia);
  user.profile = { userId: 1, nickname: "测试用户" };
  user.playlists = [
    { id: "2", name: "收藏", subscribed: true, trackCount: 3 },
    { id: "3", name: "自建", subscribed: false, trackCount: 0 },
    { id: "1", name: "红心", subscribed: false, specialType: 5 },
  ];
  const wrapper = mount(Favorites, {
    global: {
      plugins: [pinia, createI18n({ legacy: false, locale: "zh-CN", messages: { "zh-CN": zhCN } })],
      stubs: { STabs: true },
    },
  });
  expect(wrapper.text()).toContain("共 2 个歌单");
  const cards = wrapper.findAll("button");
  expect(cards.map((card) => card.text())).toEqual(["自建 我创建的 · 共 0 首", "收藏 共 3 首"]);
  await cards[0].trigger("click");
  expect(push).toHaveBeenCalledWith("/collection/netease/playlist/3");
  wrapper.unmount();
});
