import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Check, ChevronLeft, ChevronRight } from 'lucide-react';
import { propertyService } from '../../services/api';
import PropertyFormFields, {
  initialPropertyForm,
  buildPropertyPayload,
  PROPERTY_TYPES,
} from '../../components/properties/PropertyFormFields';

const STEPS = [
  { key: 'location', title: 'Ubicación', subtitle: 'Contános dónde está tu propiedad.' },
  { key: 'details', title: 'Características', subtitle: 'Contános cómo es por dentro.' },
  { key: 'price', title: 'Precio', subtitle: 'Definí el precio de alquiler y las amenities.' },
  { key: 'media', title: 'Fotos y descripción', subtitle: 'Sumá fotos y contale a los interesados sobre la propiedad.' },
  { key: 'review', title: 'Revisar y publicar', subtitle: 'Revisá que todo esté correcto antes de publicar.' },
];

function validateStep(key, form) {
  if (key === 'location') {
    if (!form.address.trim()) return 'Falta la dirección.';
    if (!form.neighborhood) return 'Elegí un barrio o localidad.';
    if (!form.city.trim()) return 'Falta la ciudad.';
  }
  if (key === 'details') {
    if (!form.rooms || Number(form.rooms) < 1) return 'Indicá la cantidad de ambientes.';
    if (!form.bathrooms || Number(form.bathrooms) < 1) return 'Indicá la cantidad de baños.';
  }
  if (key === 'price') {
    if (!form.price || Number(form.price) <= 0) return 'Indicá el precio de alquiler.';
  }
  return null;
}

function SummaryCard({ title, onEdit, children }) {
  return (
    <div className="card">
      <div className="flex items-center justify-between mb-2">
        <h3 className="font-semibold text-primary">{title}</h3>
        <button type="button" onClick={onEdit} className="text-accent text-sm font-medium">Editar</button>
      </div>
      <div className="text-sm text-gray-600 space-y-1">{children}</div>
    </div>
  );
}

function ReviewSummary({ form, onEdit }) {
  return (
    <div className="space-y-4">
      <SummaryCard title="Ubicación" onEdit={() => onEdit(0)}>
        <p>{PROPERTY_TYPES.find((t) => t.value === form.property_type)?.label}</p>
        <p>{form.address}</p>
        <p>{form.neighborhood}{form.city ? `, ${form.city}` : ''}</p>
      </SummaryCard>
      <SummaryCard title="Características" onEdit={() => onEdit(1)}>
        <p>{form.rooms} ambientes · {form.bedrooms || 0} dormitorios · {form.bathrooms} baños</p>
        {(form.covered_area_m2 || form.total_area_m2) && <p>{form.covered_area_m2 || form.total_area_m2} m²</p>}
        {form.age !== '' && <p>{form.age} años de antigüedad</p>}
      </SummaryCard>
      <SummaryCard title="Precio" onEdit={() => onEdit(2)}>
        <p>{form.currency} {form.price || '—'}{form.expenses ? ` + $${form.expenses} expensas` : ''}</p>
        {form.amenities.length > 0 && <p className="text-gray-500">{form.amenities.join(', ')}</p>}
      </SummaryCard>
      <SummaryCard title="Fotos y descripción" onEdit={() => onEdit(3)}>
        <p>{form.images.length} foto{form.images.length === 1 ? '' : 's'} cargada{form.images.length === 1 ? '' : 's'}</p>
        <p className="text-gray-500">{form.description ? `${form.description.slice(0, 140)}${form.description.length > 140 ? '…' : ''}` : 'Sin descripción'}</p>
      </SummaryCard>
    </div>
  );
}

export default function CreatePropertyPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [form, setForm] = useState(initialPropertyForm);
  const [isSaving, setIsSaving] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);

  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }));
  const step = STEPS[stepIndex];
  const isReview = step.key === 'review';

  const goNext = () => {
    const error = validateStep(step.key, form);
    if (error) {
      toast.error(error);
      return;
    }
    setStepIndex((i) => Math.min(i + 1, STEPS.length - 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const goBack = () => {
    setStepIndex((i) => Math.max(i - 1, 0));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const goToStep = (i) => {
    if (i < stepIndex) {
      setStepIndex(i);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handlePublish = async () => {
    setIsSaving(true);
    try {
      await propertyService.store(buildPropertyPayload(form));
      toast.success('¡Propiedad publicada! Va a quedar visible apenas se apruebe.');
      queryClient.invalidateQueries({ queryKey: ['my-properties'] });
      navigate('/dashboard/properties');
    } catch (err) {
      toast.error(err.response?.data?.message || 'No se pudo publicar la propiedad.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="max-w-3xl">
      <h1 className="text-2xl font-bold text-primary mb-1">Publicar mi propiedad</h1>
      <p className="text-gray-500 mb-6">{step.subtitle}</p>

      <div className="flex items-center mb-2">
        {STEPS.map((s, i) => (
          <div key={s.key} className="flex items-center flex-1 last:flex-none">
            <button
              type="button"
              onClick={() => goToStep(i)}
              disabled={i > stepIndex}
              title={s.title}
              className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold flex-shrink-0 transition-colors ${
                i < stepIndex
                  ? 'bg-accent text-primary cursor-pointer'
                  : i === stepIndex
                  ? 'bg-primary text-white'
                  : 'bg-gray-100 text-gray-400'
              }`}
            >
              {i < stepIndex ? <Check className="w-4 h-4" /> : i + 1}
            </button>
            {i < STEPS.length - 1 && (
              <div className={`h-0.5 flex-1 mx-2 ${i < stepIndex ? 'bg-accent' : 'bg-gray-100'}`} />
            )}
          </div>
        ))}
      </div>
      <p className="text-xs text-gray-400 mb-6">Paso {stepIndex + 1} de {STEPS.length}: {step.title}</p>

      <div
        onKeyDown={(e) => {
          if (e.key === 'Enter' && e.target.tagName !== 'TEXTAREA') e.preventDefault();
        }}
        className="space-y-6"
      >
        {!isReview && <PropertyFormFields form={form} set={set} setForm={setForm} step={step.key} />}
        {isReview && <ReviewSummary form={form} onEdit={goToStep} />}

        <div className="flex items-center justify-between pt-2">
          {stepIndex > 0 ? (
            <button type="button" onClick={goBack} className="btn-outline flex items-center gap-1">
              <ChevronLeft className="w-4 h-4" /> Atrás
            </button>
          ) : <span />}

          {!isReview ? (
            <button type="button" onClick={goNext} className="btn-primary flex items-center gap-1">
              Siguiente <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <button type="button" onClick={handlePublish} disabled={isSaving} className="btn-primary disabled:opacity-50">
              {isSaving ? 'Publicando...' : 'Publicar propiedad'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
