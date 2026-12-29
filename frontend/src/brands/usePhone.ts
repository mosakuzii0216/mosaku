import { useSyncExternalStore } from "react";

const query = "(max-width: 599px)";

// スマホの幅か。絵の置き方を、PCとスマホで変えるために見る
export const usePhone = () =>
  useSyncExternalStore(
    (onChange) => {
      const media = matchMedia(query);
      media.addEventListener("change", onChange);
      return () => media.removeEventListener("change", onChange);
    },
    () => matchMedia(query).matches,
  );
