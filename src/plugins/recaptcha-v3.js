import { VueReCaptcha } from "vue-recaptcha-v3";

export default defineNuxtPlugin((nuxtApp) => {
  const config = useRuntimeConfig();
  const siteKey = config.public.RECAPTCHA_SITE_KEY || config.public.CAPTCHA_Site_Key;

  if (!siteKey) {
    console.warn("RECAPTCHA_SITE_KEY is not configured. reCAPTCHA will be disabled.");
    return;
  }

  nuxtApp.vueApp.use(VueReCaptcha, {
    siteKey,
    // loaderOptions: {
    //   autoHideBadge: false,
    //   explicitRenderParameters: {
    //     badge: "bottomleft",
    //   },
    // },
  });
});
