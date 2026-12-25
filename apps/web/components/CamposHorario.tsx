import { DIAS_SEMANA, type Horario } from '@moqugua/shared';

export function CamposHorario({ horario }: { horario?: Horario | null }) {
  return (
    <fieldset className="space-y-2 text-sm">
      <legend className="font-medium">Días y horas de atención</legend>
      <div className="flex flex-wrap gap-3 pt-1">
        {[1, 2, 3, 4, 5, 6, 0].map((d) => (
          <label key={d} className="flex items-center gap-1"><input type="checkbox" name="dia" value={d} defaultChecked={horario?.dias.includes(d)} /> {DIAS_SEMANA[d]}</label>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-3">
        <label>Abre<input type="time" name="abre" defaultValue={horario?.abre} className="campo mt-1" /></label>
        <label>Cierra<input type="time" name="cierra" defaultValue={horario?.cierra} className="campo mt-1" /></label>
      </div>
      <label className="flex items-center gap-1.5"><input type="checkbox" name="veinticuatro" defaultChecked={horario?.veinticuatro} /> Atiendo las 24 horas</label>
    </fieldset>
  );
}
