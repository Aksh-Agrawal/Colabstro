import { useBadges } from "../context/BadgeContext";
import BadgePopup from "./BadgePopup";

const BadgePopupWrapper = () => {
  const { showPopup, pendingPopupBadges, handlePopupComplete } = useBadges();

  if (!showPopup || pendingPopupBadges.length === 0) return null;

  return (
    <BadgePopup badges={pendingPopupBadges} onComplete={handlePopupComplete} />
  );
};

export default BadgePopupWrapper;
