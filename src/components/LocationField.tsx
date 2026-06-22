import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { MapPin, Loader2 } from 'lucide-react';
import { getCurrentPosition, reverseGeocode } from '@/lib/geo';
import { MapPicker } from './MapPicker';
import { toast } from 'sonner';

interface Props {
  lat: number | null;
  lng: number | null;
  address: string;
  radius: number;
  onChange: (v: { lat: number; lng: number; address: string; radius: number }) => void;
}
export function LocationField({ lat, lng, address, radius, onChange }: Props) {
  const { t } = useTranslation();
  const [loading, setLoading] = useState(false);
  const useGPS = async () => {
    setLoading(true);
    try {
      const pos = await getCurrentPosition();
      const addr = (await reverseGeocode(pos.lat, pos.lng)) ?? '';
      onChange({ lat: pos.lat, lng: pos.lng, address: addr, radius });
      toast.success(t('common.locationSet'));
    } catch {
      toast.error(t('common.locationFailed'));
    } finally { setLoading(false); }
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-2 sm:flex-row">
        <Button type="button" variant="secondary" onClick={useGPS} disabled={loading} className="gap-2">
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <MapPin className="h-4 w-4" />}
          {loading ? t('common.locating') : t('donation.useGPS')}
        </Button>
        <Input
          placeholder={t('donation.address')}
          value={address}
          onChange={(e) => onChange({ lat: lat ?? 17.385, lng: lng ?? 78.4867, address: e.target.value, radius })}
        />
      </div>
      <MapPicker
        lat={lat ?? 17.385}
        lng={lng ?? 78.4867}
        onPick={(la, ln) => onChange({ lat: la, lng: ln, address, radius })}
      />
      <div>
        <Label className="mb-2 block">{t('donation.radius')}: <span className="font-semibold text-primary">{radius} km</span></Label>
        <Slider min={1} max={10} step={1} value={[radius]} onValueChange={(v) => onChange({ lat: lat ?? 17.385, lng: lng ?? 78.4867, address, radius: v[0] })} />
      </div>
    </div>
  );
}
