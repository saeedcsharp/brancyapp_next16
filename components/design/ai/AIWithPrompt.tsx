import React, { useState } from "react";
import { useSession } from "next-auth/react";
import { AIButton } from "brancy/components/design/ai/AIButton";
import AiPrompt from "brancy/components/design/ai/aiPrompt";
import styles from "./aiPrompt.module.css";
import { fetchAndCheckFeature } from "brancy/helper/checkFeature";
import { PsgFeatureType } from "brancy/models/enums";
import NotFeature from "brancy/components/notOk/notFeature";
import Modal from "brancy/components/design/modal";

interface AIWithPromptProps {
  aiLoading: boolean;
  handleAIPromptSubmit: (prompt: string) => void;
  tags: string[];
  disabled?: boolean;
  buttonProps?: Omit<React.ComponentProps<typeof AIButton>, "onClick" | "loading">;
}

export default function AIWithPrompt({
  aiLoading,
  handleAIPromptSubmit,
  buttonProps,
  tags,
  disabled = false,
}: AIWithPromptProps) {
  const { data: session } = useSession();
  const [showAIInput, setShowAIInput] = useState(false);
  const [showNotFeature, setShowNotFeature] = useState(false);
  const isDisabled = disabled || Boolean(buttonProps?.disabled);

  const handleAIIconClick = async () => {
    if (isDisabled) return;
    const featureIsCheck = await fetchAndCheckFeature(PsgFeatureType.AI, session);
    if (!featureIsCheck) {
      setShowNotFeature(true);
      return;
    }
    setShowAIInput(!showAIInput);
  };

  const handleClosePrompt = () => {
    setShowAIInput(false);
  };

  const handleSubmit = (prompt: string) => {
    if (isDisabled) return;
    handleAIPromptSubmit(prompt);
    setShowAIInput(false); // Close popup after submit
  };

  return (
    <div className={`${styles.aiPromptContainer} ${isDisabled ? "fadeDiv" : ""}`}>
      <AIButton {...buttonProps} disabled={isDisabled} onClick={handleAIIconClick} loading={aiLoading} />
      {!isDisabled && showAIInput && (
        <AiPrompt aiLoading={aiLoading} handleAIPromptSubmit={handleSubmit} onClose={handleClosePrompt} tags={tags} />
      )}
      <Modal closePopup={() => setShowNotFeature(false)} classNamePopup="popupSendFile" showContent={showNotFeature}>
        <NotFeature onClose={() => setShowNotFeature(false)} upgradeQuery={{ section: "ai" }} />
      </Modal>
    </div>
  );
}

// مدل کاری به صورت فقط دکمه

//   <AIButton
//   onClick={handleAIButtonClick}
//   loading={apiLoading}
//   title="AI Caption Generator"
//   ariaLabel="AI Caption Generator"
//   />

// مدل کاری به صورت دکمه و ورودی
//   <AIWithPrompt aiLoading={aiLoading} handleAIPromptSubmit={handleAIPromptSubmit} />
