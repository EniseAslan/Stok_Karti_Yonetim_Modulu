import { useEffect, useMemo, useState, type ReactNode, type SubmitEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import {
  createStokKarti,
  deleteStokKarti,
  getStokKarti,
  updateStokKarti,
} from '../../../api/stokKarti.api';
import {
  Birim,
  DURUM_LABEL,
  Durum,
  Kategori,
  type Depo,
  type StokKarti,
  type StokKartiForm,
  type StokKartiFormValues,
} from '../../../types/stokKarti.types';
import { hesaplaStokDegeri } from '../../../utils/_project/stokKarti';
import DepoModal from '../modal/DepoModal';
import GenelBilgiler from './GenelBilgiler';
import StokBilgileri from './StokBilgileri';
import styles from './StokKartiCard.module.scss';

const requiredNumber = (label: string) =>
  Yup.number()
    .transform((value, original) => (original === '' ? undefined : value))
    .typeError(`${label} bir sayı olmalıdır`)
    .min(0, `${label} 0 veya daha büyük olmalıdır`)
    .required(`${label} zorunludur`);

const validationSchema = Yup.object({
  ad: Yup.string().trim().required('Ad zorunludur'),
  stokMiktari: requiredNumber('Stok miktarı'),
  birimFiyat: requiredNumber('Birim fiyat'),
});

const EMPTY_FORM: StokKartiFormValues = {
  ad: '',
  kod: '',
  kategori: Kategori.Hammadde,
  birim: Birim.Adet,
  stokMiktari: '',
  birimFiyat: '',
  durum: Durum.Aktif,
  depoId: 0,
  depoAdi: '',
};

type TabKey = 'genel' | 'stok';
const TABS: { key: TabKey; label: string; fields: (keyof StokKartiForm)[] }[] =
  [
    { key: 'genel', label: 'Genel Bilgiler', fields: ['ad'] },
    {
      key: 'stok',
      label: 'Depo / Stok Bilgileri',
      fields: ['stokMiktari', 'birimFiyat'],
    },
  ];

interface StokKartiCardProps {
  isInModal?: boolean;
  stokId?: number;
  onSaved?: (saved: StokKarti) => void;
  onClose?: () => void;
}

function StokKartiCard({
  isInModal = false,
  stokId,
  onSaved,
  onClose,
}: StokKartiCardProps) {
  const params = useParams();
  const navigate = useNavigate();
  const routeId = params.id !== undefined ? Number(params.id) : undefined;
  const recordId = isInModal ? stokId : routeId;
  const isNew = recordId === undefined;

  const [loading, setLoading] = useState<boolean>(!isNew);
  const [error, setError] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<boolean>(false);
  const [depoModalOpen, setDepoModalOpen] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<TabKey>('genel');

  const formik = useFormik<StokKartiFormValues>({
    initialValues: EMPTY_FORM,
    validationSchema,
    onSubmit: async (values) => {
      setSaveError(null);
      try {
        const payload: StokKartiForm = {
          ...values,
          stokMiktari: Number(values.stokMiktari),
          birimFiyat: Number(values.birimFiyat),
        };

        const saved =
          recordId === undefined
            ? await createStokKarti(payload)
            : await updateStokKarti(recordId, payload);

        if (isInModal) {
          onSaved?.(saved);
        } else {

          navigate('/stok-karti', {
            state: {
              notification:
                recordId === undefined
                  ? 'Kayıt oluşturuldu'
                  : 'Kayıt güncellendi',
            },
          });
        }
      } catch {
        setSaveError(
          'Kayıt kaydedilemedi. Sunucuya ulaşılamıyor olabilir, lütfen tekrar deneyin.',
        );
      }
    },
  });

  const { setValues } = formik;

  useEffect(() => {
    if (recordId === undefined) return;

    const load = async () => {
      try {
        const data = await getStokKarti(recordId);
        setValues(data);
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Bilinmeyen hata';
        setError(message.includes('404') ? 'Kayıt bulunamadı.' : message);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [recordId, setValues]);


  const stokDegeri = useMemo(
    () =>
      hesaplaStokDegeri(
        Number(formik.values.stokMiktari),
        Number(formik.values.birimFiyat),
      ),
    [formik.values.stokMiktari, formik.values.birimFiyat],
  );


  const handleDepoSelect = (depo: Depo) => {
    formik.setValues({
      ...formik.values,
      depoId: depo.id,
      depoAdi: depo.adi,
    });
    setDepoModalOpen(false);
  };


  const handleDelete = async () => {
    if (recordId === undefined) return;

    const ok = window.confirm('Bu kaydı silmek istediğinize emin misiniz?');
    if (!ok) return;

    setSaveError(null);
    setDeleting(true);
    try {
      await deleteStokKarti(recordId);
      navigate('/stok-karti', { state: { notification: 'Kayıt silindi' } });
    } catch {
      setSaveError('Silme işlemi başarısız oldu. Lütfen tekrar deneyin.');
      setDeleting(false);
    }
  };


  const handleFormSubmit = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    const errors = await formik.validateForm();
    const firstBadTab = TABS.find((tab) => tab.fields.some((f) => errors[f]));
    if (firstBadTab) setActiveTab(firstBadTab.key);
    formik.handleSubmit();
  };

  const tabHasError = (fields: (keyof StokKartiForm)[]) =>
    fields.some(
      (f) => formik.errors[f] && (formik.submitCount > 0 || formik.touched[f]),
    );

  const title = isNew ? 'Yeni Stok Kartı' : `Stok Kartı #${recordId}`;
  const showValidationSummary = formik.submitCount > 0 && !formik.isValid;

 
  const wrap = (body: ReactNode) =>
    isInModal ? (
      <div className={styles.overlay}>
        <div
          className={styles.cardDialog}
          role="dialog"
          aria-modal="true"
          aria-label={title}
        >
          {body}
        </div>
      </div>
    ) : (
      <div className={styles.pageRoot}>{body}</div>
    );

  if (loading) return wrap(<p className={styles.message}>Yükleniyor…</p>);

  if (error) {
    return wrap(
      <div className={styles.message}>
        <p>Hata: {error}</p>
        {isInModal ? (
          <button
            type="button"
            className={styles.secondaryButton}
            onClick={onClose}
          >
            Kapat
          </button>
        ) : (
          <Link to="/stok-karti" className={styles.secondaryButton}>
            ← Listeye dön
          </Link>
        )}
      </div>,
    );
  }

  return wrap(
    <>
      <header className={styles.header}>
        <div className={styles.headerMain}>
          {!isInModal && (
            <Link
              to="/stok-karti"
              className={styles.back}
              aria-label="Listeye dön"
            >
              ←
            </Link>
          )}
          <h1 className={styles.headerTitle}>{title}</h1>
        </div>

        <div className={styles.headerSide}>
          <span
            className={`${styles.pill} ${
              formik.values.durum === Durum.Aktif
                ? styles.pillActive
                : styles.pillPassive
            }`}
          >
            {DURUM_LABEL[formik.values.durum]}
          </span>
          {isInModal && (
            <button
              type="button"
              className={styles.closeButton}
              aria-label="Kapat"
              onClick={onClose}
            >
              ×
            </button>
          )}
        </div>
      </header>

      <form onSubmit={handleFormSubmit} className={styles.form}>
        <div className={styles.body}>
          <div className={styles.tabs} role="tablist">
            {TABS.map((tab) => (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={activeTab === tab.key}
                className={`${styles.tab} ${
                  activeTab === tab.key ? styles.tabActive : ''
                }`}
                onClick={() => setActiveTab(tab.key)}
              >
                {tab.label}
                {tabHasError(tab.fields) && (
                  <span className={styles.tabDot} aria-label="Hatalı alan var" />
                )}
              </button>
            ))}
          </div>

          {(saveError || showValidationSummary) && (
            <div className={styles.alert} role="alert">
              {saveError ?? 'Lütfen işaretli alanları düzeltin.'}
            </div>
          )}

          {activeTab === 'genel' && <GenelBilgiler formik={formik} />}

          {activeTab === 'stok' && (
            <StokBilgileri
              formik={formik}
              stokDegeri={stokDegeri}
              onDepoSec={() => setDepoModalOpen(true)}
            />
          )}
        </div>

        <div className={styles.actions}>
          <button
            type="submit"
            className={styles.primaryButton}
            disabled={formik.isSubmitting || deleting}
          >
            Kaydet
          </button>
          {isInModal ? (
            <button
              type="button"
              className={styles.secondaryButton}
              onClick={onClose}
            >
              Vazgeç
            </button>
          ) : (
            <Link to="/stok-karti" className={styles.secondaryButton}>
              Vazgeç
            </Link>
          )}
          {!isInModal && !isNew && (
            <button
              type="button"
              className={`${styles.secondaryButton} ${styles.dangerButton}`}
              disabled={formik.isSubmitting || deleting}
              onClick={handleDelete}
            >
              Sil
            </button>
          )}
        </div>
      </form>

      {depoModalOpen && (
        <DepoModal
          onSelect={handleDepoSelect}
          onClose={() => setDepoModalOpen(false)}
        />
      )}
    </>,
  );
}

export default StokKartiCard;