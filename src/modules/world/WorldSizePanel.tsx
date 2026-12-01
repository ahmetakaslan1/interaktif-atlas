import TrueSize from '../scale/TrueSize';
import data from '../../data/trueSize.json';
import { Action } from '../../core/ui/Action';
export function TrueSizePanel({
  id,
  open,
  toggle,
  onGesture,
}: {
  id: string;
  open: boolean;
  toggle: () => void;
  onGesture?: (active: boolean) => void;
}) {
  if (!(id in data.silhouettes)) return null;
  return (
    <>
      <Action
        label="Gerçek boyutla karşılaştır"
        selected={open}
        onPress={toggle}
      />
      {open && <TrueSize key={id} initialId={id} onGesture={onGesture} />}
    </>
  );
}
