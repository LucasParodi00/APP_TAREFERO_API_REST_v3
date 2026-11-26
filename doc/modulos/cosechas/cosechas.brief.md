---
type: brief
module: "COS"
status: Vigente
author: "Ingeniero"
---

# Cosechas — Brief

- **B-01** — Cosechas debe registrar y proporcionar a Personal cantidades productivas confirmadas atribuidas individualmente a cada Empleado. Cada hecho debe pertenecer a una Empresa, identificar la Cosecha o producción de origen, el Empleado, la cantidad, su unidad, su versión y su estado de confirmación. Las correcciones y anulaciones deben conservar historia, actor, fecha y motivo. Personal utiliza exclusivamente hechos confirmados para calcular POR_PRODUCCION.
- **B-02** — Cada cosecha debe registrarse para una Empresa con fecha, responsable y vincularse obligatoriamente a una Implantación/Ciclo productivo y a un Lote o Chacra de Territorio. Opcionalmente puede asociarse a una Labor de cosecha para vincular el trabajo operativo y tiempos del personal.
- **B-03** — Una cosecha registra una o más líneas de producto obtenido, especificando la partida resultante, la clasificación o calidad del producto, la cantidad recolectada y la unidad canónica compatible.
- **B-04** — El sistema debe permitir registrar pesajes asociados a la cosecha o al despacho (peso bruto, tara, peso neto calculado, balanza utilizada, fecha y comprobante/ticket adjunto). Un nuevo pesaje no sobrescribe mediciones previas; se debe distinguir el pesaje de origen del pesaje tomado en destino.
- **B-05** — Cada línea cosechada debe poder destinarse a almacenamiento (genera una entrada física a almacén como Existencia por producto y partida en Inventario) o a entrega directa (queda disponible para ser asignada a un despacho/camión directamente a destino sin crear un almacén ficticio intermedio, controlando que no se asigne más cantidad de la cosechada).
- **B-06** — El sistema debe permitir registrar la entrega/despacho de una o varias líneas de cosecha hacia un Destino (Tercero), identificando el transporte/vehículo, remito/documento de traslado, fecha de salida y cantidades despachadas.
- **B-07** — Al recibir la producción en destino, se debe registrar la cantidad neta reconocida y aceptada por el receptor y su ticket de balanza de destino. Si existen diferencias entre lo despachado y lo recibido (mermas, descuentos por calidad), deben conciliarse con motivo explícito sin alterar las cantidades originales cosechadas ni despachadas.

