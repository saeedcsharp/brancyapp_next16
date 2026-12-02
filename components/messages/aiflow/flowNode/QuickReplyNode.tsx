import React, { useCallback } from "react";
import { useTranslation } from "react-i18next";
import InputBox from "brancy/components/design/inputBox/inputBox";
import { LanguageKey } from "brancy/i18n";
import styles from "./QuickReplyNode.module.css";
import { BaseNodeProps, NodeData } from "brancy/components/messages/aiflow/flowNode/types";
interface QuickReplyNodeProps extends BaseNodeProps {
  updateStateWithHistory: (updater: (prev: any) => any) => void;
}
export const QuickReplyNode: React.FC<QuickReplyNodeProps> = ({
  node,
  updateNodeData,
  updateStateWithHistory,
}) => {
  const [isTitleFocused, setIsTitleFocused] = React.useState<boolean>(false);
  const { t } = useTranslation();
  const defaultTitlePlaceholder = t(LanguageKey.New_Flow_quick_reply_title_placeholder);
  const addOutputToNode = useCallback(() => {
    updateStateWithHistory((prev: any) => {
      const currentNode = prev.nodes.find((n: any) => n.id === node.id);
      if (!currentNode) return prev;

      const outputCount = (currentNode.buttonOutputs || []).length;
      const usedIds = new Set((currentNode.buttonOutputs || []).map((output: { id: string }) => output.id));
      let nextNumber = outputCount + 1;
      while (usedIds.has(`output${nextNumber}`)) nextNumber++;
      const newOutputId = `output${nextNumber}`;

      return {
        ...prev,
        nodes: prev.nodes.map((n: any) => {
          if (n.id === node.id) {
            const newButtonOutput = { id: newOutputId, type: "output" as const, label: `Button ${outputCount + 1}` };
            return {
              ...n,
              buttonOutputs: [...(n.buttonOutputs || []), newButtonOutput],
              data: {
                ...n.data,
                buttons: [...(n.data?.buttons || []), `Button ${outputCount + 1}`],
              },
            };
          }
          return n;
        }),
      };
    });
  }, [node.id, updateStateWithHistory]);
  // Initialize title with default placeholder if empty
  React.useEffect(() => {
    if (!node.data?.title || node.data.title === "") {
      updateNodeData(node.id, { title: defaultTitlePlaceholder });
    }
  }, []);

  return (
    <div className={styles.container}>
      {/* Title Input */}
      <div className={styles.titleSection}>
        <div onClick={(e) => e.stopPropagation()}>
          <InputBox
            value={node.data?.title === defaultTitlePlaceholder ? "" : node.data?.title || ""}
            maxLength={140}
            handleInputChange={(e) => {
              updateNodeData(node.id, { title: e.target.value });
            }}
            handleInputonFocus={(e) => {
              setIsTitleFocused(true);
              if (node.data?.title === defaultTitlePlaceholder) {
                updateNodeData(node.id, { title: "" });
              }
            }}
            handleInputBlur={(e) => {
              setIsTitleFocused(false);
              if (!node.data?.title || node.data.title.trim() === "") {
                updateNodeData(node.id, { title: defaultTitlePlaceholder });
              }
            }}
            placeHolder={defaultTitlePlaceholder}
            className="textinputbox"
            name="quick reply title"
          />
        </div>
      </div>

      <button
        onClick={(e) => {
          e.stopPropagation();
          addOutputToNode();
        }}
        className="saveButton">
        <strong>+ </strong> {t(LanguageKey.New_Flow_add_button)}
      </button>
    </div>
  );
};

// Height calculation for this node type
export const getQuickReplyNodeHeight = (node: NodeData): number => {
  const titleHeight = 60; // label + input + margins
  return titleHeight + 50;
};

// Node container class name for styling the node border
export const quickreplyNodeClassName = styles.nodeContainer;
