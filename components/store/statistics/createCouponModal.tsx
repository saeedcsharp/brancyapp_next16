import { FormEvent, useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import SetTimeAndDate from "brancy/components/dateAndTime/setTimeAndDate";
import InputBox from "brancy/components/design/inputBox/inputBox";
import RingLoader from "brancy/components/design/loader/ringLoder";
import Modal from "brancy/components/design/modal";
import { InternalResponseType, internalNotify, NotifType } from "brancy/components/notifications/notificationBox";
import SwitchButton from "brancy/components/design/switchButton/switchButton";
import { LanguageKey } from "brancy/i18n";
import styles from "./createCouponModal.module.css";
import initialzedTime from "brancy/helper/manageTimer";
import { DateObject } from "react-multi-date-picker";

export interface CreateCouponRequest {
  code: string;
  discount: number;
  expireTime: number;
  maxCount: number;
  phoneNumber: string;
  showInBio: boolean;
  maxDiscount: number | null;
}

interface CreateCouponModalProps {
  showContent: boolean;
  closePopup: () => void;
  onCreate: (coupon: CreateCouponRequest, couponId?: number) => Promise<boolean>;
}

const ONE_HOUR_MS = 3600000;
const getDefaultExpireTime = () => Date.now() + ONE_HOUR_MS;

const createInitialForm = (): CreateCouponRequest => ({
  code: "",
  discount: 0,
  expireTime: getDefaultExpireTime(),
  maxCount: 0,
  phoneNumber: "",
  showInBio: true,
  maxDiscount: null,
});

const CreateCouponModal = ({ showContent, closePopup, onCreate }: CreateCouponModalProps) => {
  const { t } = useTranslation();
  const [form, setForm] = useState<CreateCouponRequest>(createInitialForm);
  const [isCreating, setIsCreating] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const isFormInvalid = useMemo(
    () => !form.code.trim() || form.discount <= 0 || form.maxCount <= 0,
    [form.code, form.discount, form.maxCount],
  );

  useEffect(() => {
    if (!showContent) return;
    const defaultExpireTime = getDefaultExpireTime();
    setForm((previous) =>
      previous.expireTime && previous.expireTime >= defaultExpireTime
        ? previous
        : { ...previous, expireTime: defaultExpireTime },
    );
  }, [showContent]);

  const handleClose = () => {
    setShowDatePicker(false);
    closePopup();
  };

  const handleSaveDate = (date: string | undefined) => {
    if (!date) return;
    setForm((previous) => ({ ...previous, expireTime: Number(date) }));
    setShowDatePicker(false);
  };

  const handleCreate = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isFormInvalid) return;

    const minimumExpireTime = Math.floor(Date.now() / 1000) + 3600;
    if (!form.expireTime || form.expireTime < minimumExpireTime) {
      internalNotify(InternalResponseType.TimeExpire, NotifType.Warning);
      return;
    }

    setIsCreating(true);
    const succeeded = await onCreate({ ...form, code: form.code.trim(), phoneNumber: form.phoneNumber.trim() });
    if (succeeded) {
      setForm(createInitialForm());
      handleClose();
    }
    setIsCreating(false);
  };

  const defaultExpireTime = form.expireTime || getDefaultExpireTime();

  return (
    <Modal closePopup={handleClose} classNamePopup="popup" showContent={showContent}>
      {showDatePicker ? (
        <SetTimeAndDate
          removeMask={handleClose}
          saveDateAndTime={handleSaveDate}
          backToNormalPicker={() => setShowDatePicker(false)}
          startDay={defaultExpireTime}
          fromUnix={getDefaultExpireTime()}
          endUnix={Date.now() + 31536000000}
          title={t(LanguageKey.storestatistics_couponExpiry)}
        />
      ) : (
        <form className={styles.form} onSubmit={handleCreate}>
          <div className={styles.header}>
            <h2 id="modal-title">{t(LanguageKey.storestatistics_addCoupon)}</h2>
          </div>
          <div className={styles.fields}>
            <div className={styles.visibilityControl}>
              <span>{t(LanguageKey.storestatistics_showInBio)}</span>
              <SwitchButton
                name="newCouponShowInBio"
                checked={form.showInBio}
                handleToggle={(event) => setForm((previous) => ({ ...previous, showInBio: event.target.checked }))}
                role="switch"
              />
            </div>
            <div className="headerandinput">
              <div className="headertext">{t(LanguageKey.storestatistics_couponExpiry)}</div>
              <div className="headerparent">
                <button className={styles.dateButton} type="button" onClick={() => setShowDatePicker(true)}>
                  <span>
                    {new DateObject({
                      date: defaultExpireTime,
                      calendar: initialzedTime().calendar,
                      locale: initialzedTime().locale,
                    }).format("YYYY/MM/DD")}
                  </span>
                  <img src="/selectDate-item.svg" alt="" aria-hidden="true" />
                </button>
              </div>
            </div>
            <div className="headerandinput">
              <div className="headertext">{t(LanguageKey.storestatistics_couponCode)}</div>
              <div className="headerparent">
                <InputBox
                  className="textinputbox"
                  value={form.code}
                  handleInputChange={(event) => setForm((previous) => ({ ...previous, code: event.target.value }))}
                  placeHolder={t(LanguageKey.storestatistics_couponCode)}
                  dangerOnEmpty
                />
              </div>
            </div>
            <div className="headerandinput">
              <div className="headertext">{t(LanguageKey.storestatistics_discountPercent)}</div>
              <div className="headerparent">
                <InputBox
                  className="textinputbox"
                  value={String(form.discount || "")}
                  handleInputChange={(event) =>
                    setForm((previous) => ({ ...previous, discount: Number(event.target.value) || 0 }))
                  }
                  placeHolder={t(LanguageKey.storestatistics_discountPercent)}
                  numberType
                  inputMode="numeric"
                  dangerOnEmpty
                />
              </div>
            </div>
            <div className="headerandinput">
              <div className="headertext">{t(LanguageKey.storestatistics_maxUses)}</div>
              <div className="headerparent">
                <InputBox
                  className="textinputbox"
                  value={String(form.maxCount || "")}
                  handleInputChange={(event) =>
                    setForm((previous) => ({ ...previous, maxCount: Number(event.target.value) || 0 }))
                  }
                  placeHolder={t(LanguageKey.storestatistics_maxUses)}
                  numberType
                  inputMode="numeric"
                  dangerOnEmpty
                />
              </div>
            </div>
            <div className="headerandinput">
              <div className="headertext">{t(LanguageKey.storestatistics_phoneNumber)}</div>
              <div className="headerparent">
                <InputBox
                  className="textinputbox"
                  value={form.phoneNumber}
                  handleInputChange={(event) =>
                    setForm((previous) => ({ ...previous, phoneNumber: event.target.value }))
                  }
                  placeHolder={t(LanguageKey.storestatistics_phoneNumber)}
                  inputMode="tel"
                />
              </div>
            </div>
            <div className="headerandinput">
              <div className="headertext">{t(LanguageKey.storestatistics_maxDiscountOptional)}</div>
              <div className="headerparent">
                <InputBox
                  className="textinputbox"
                  value={form.maxDiscount === null ? "" : String(form.maxDiscount)}
                  handleInputChange={(event) =>
                    setForm((previous) => ({
                      ...previous,
                      maxDiscount: event.target.value === "" ? null : Number(event.target.value) || 0,
                    }))
                  }
                  placeHolder={t(LanguageKey.storestatistics_maxDiscountOptional)}
                  numberType
                  inputMode="numeric"
                />
              </div>
            </div>
          </div>
          <div className="ButtonContainer">
            <button type="button" onClick={handleClose} className="cancelButton">
              {t(LanguageKey.cancel)}
            </button>
            <button
              className={`${isFormInvalid ? "disableButton" : "saveButton"}`}
              type="submit"
              disabled={isCreating || isFormInvalid}>
              {isCreating ? <RingLoader /> : t(LanguageKey.storestatistics_addCoupon)}
            </button>
          </div>
        </form>
      )}
    </Modal>
  );
};

export default CreateCouponModal;
