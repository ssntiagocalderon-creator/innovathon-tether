"""Cálculo de los valores de referencia de docs/gobierno/03_COSTOS.md (25-11-2026).

Cada insumo lleva su código C-xx del Plan (fuente que se puede abrir) o dice que es un parámetro de diseño del
equipo. No son cotizaciones: la Oficina de Abastecimiento del MTPE los reemplaza en su estudio de mercado.
Uso, desde la raíz del repo:  python3 -I docs/gobierno/03_costos_calculo.py
"""

HORAS_MES = 365 * 24 / 12  # 730 h: así cobra la nube un mes de uso continuo
TC = 3.455  # C-106: S/ por US$, venta, sistema bancario SBS, 23-11-2026 (BCRP, serie PD04640PD)

# --- 2.2 Infraestructura, escenario B (nube pública). Precios de lista de Azure, región Brasil Sur, pago por uso,
# Linux, en US$ y sin impuestos (C-107 a C-112). Las cantidades son las del diseño (01_ARQUITECTURA.md).
UNIDAD_WAF = 1  # parámetro de diseño: unidades de capacidad del WAF (mínimo para el piloto)
LOGS_GB_MES = 5  # parámetro de diseño: registros al mes; los primeros 5 GB no se cobran (C-112)
INFRA = [
    # (código, componente, cantidad, US$ por mes de cada uno, cómo se calcula)
    ('S-10', 'VM para la API (Standard_F4s_v2: 4 vCPU, 8 GiB)', 2, 0.262 * HORAS_MES, '0,262 US$/h × 730 h (C-107)'),
    ('S-11', 'Servidor con GPU para QVAC (Standard_NC4as_T4_v3: 4 vCPU, 28 GiB, 1 GPU T4)', 1, 0.894 * HORAS_MES,
     '0,894 US$/h × 730 h (C-108)'),
    ('S-12', 'PostgreSQL gestionado con réplica del mismo tamaño (2 vCore Ddsv5 + 100 GB, ×2)', 1,
     2 * (0.24 * HORAS_MES + 100 * 0.2185), '2 × (0,24 US$/h × 730 h + 100 GB × 0,2185 US$) (C-109)'),
    ('S-13', 'WAF + balanceador (Application Gateway WAF v2, 1 unidad de capacidad)', 1,
     (0.72 + UNIDAD_WAF * 0.0144) * HORAS_MES, '(0,72 + 0,0144) US$/h × 730 h (C-110); certificado: el del MTPE'),
    ('S-14', 'Copias de seguridad (500 GB en almacenamiento frío)', 1, 500 * 0.0177, '500 GB × 0,0177 US$ (C-111)'),
    ('S-15', 'Monitoreo y registros (hasta 5 GB al mes)', 1, max(0, LOGS_GB_MES - 5) * 4.6, '5 GB gratis; luego 4,60 US$/GB (C-112)'),
]

# --- 2.1 Desarrollo (una sola vez, 6 meses). Remuneración mensual de convocatorias CAS 2025-2026 de puestos
# parecidos (C-113 a C-117); dedicación y meses: parámetros de diseño del equipo. No incluye el aporte del
# empleador a EsSalud (su base para CAS en 2026 no se pudo confirmar, C-123).
DESARROLLO = [
    # (código, rol, dedicación, meses, S/ por mes, referencia)
    ('S-01', 'Líder técnico / arquitecto', 1.0, 6, 8500.00, 'C-113'),
    ('S-02', 'Desarrollador full-stack (Node/React)', 2.0, 6, 6235.81, 'C-114'),
    ('S-03', 'Desarrollador móvil (Capacitor/Android)', 1.0, 3, 7000.00, 'C-115'),
    ('S-04', 'Diseño UX y accesibilidad', 0.5, 6, 5000.00, 'C-116'),
    ('S-05', 'QA y pruebas con usuarios', 0.5, 6, 7000.00, 'C-117'),
]
PENTEST = 61000.00  # S-06, C-118: lo que pagó la ONPE en 2026 por un ethical hacking (EsSalud pagó S/ 380 000, C-119)

# --- 2.4 Operación (mensual)
OPERACION = [
    ('S-30', 'Soporte y mantenimiento (desarrollo)', 1.0, 7264.19, 'C-120'),
    ('S-31', 'Actualización de datos (estándares, vacantes, cursos)', 0.25, 8000.00, 'C-121'),
]

# --- 2.3 Mensajería: precio por SMS a celulares del Perú (C-122). El volumen sale del piloto.
SMS_USD = 0.2476


def soles(usd):
    return usd * TC


def fmt(x, dec=0):
    texto = f'{x:,.{dec}f}'
    return texto.replace(',', ' ').replace('.', ',')


if __name__ == '__main__':
    print(f'Tipo de cambio: S/ {fmt(TC, 3)} por US$ (C-106) · {HORAS_MES:.0f} h por mes\n')
    print('2.2 Infraestructura, escenario B (nube pública), por mes')
    total = 0.0
    for cod, comp, n, usd, como in INFRA:
        sub = n * usd
        total += sub
        print(f'  {cod} {comp}: {n} × {fmt(usd, 2)} = US$ {fmt(sub, 2)} (S/ {fmt(soles(sub))}) · {como}')
    gpu = INFRA[1][3]
    print(f'  Total infraestructura/mes: US$ {fmt(total, 2)} = S/ {fmt(soles(total))}')
    print(f'  Sin el servidor con GPU (piloto en modo sin_ia): US$ {fmt(total - gpu, 2)} = S/ {fmt(soles(total - gpu))}')
    infra = soles(total)
    infra_sin_gpu = soles(total - gpu)

    print('\n2.1 Desarrollo (una sola vez)')
    desarrollo = 0.0
    for cod, rol, ded, meses, mensual, ref in DESARROLLO:
        sub = ded * meses * mensual
        desarrollo += sub
        print(f'  {cod} {rol}: {fmt(ded, 1)} × {meses} meses × S/ {fmt(mensual, 2)} ({ref}) = S/ {fmt(sub, 2)}')
    desarrollo += PENTEST
    print(f'  S-06 Pruebas de penetración (servicio): S/ {fmt(PENTEST, 2)} (C-118)')
    print(f'  Total desarrollo: S/ {fmt(desarrollo, 2)}')

    print('\n2.4 Operación, por mes')
    operacion = 0.0
    for cod, rol, ded, mensual, ref in OPERACION:
        sub = ded * mensual
        operacion += sub
        print(f'  {cod} {rol}: {fmt(ded, 2)} × S/ {fmt(mensual, 2)} ({ref}) = S/ {fmt(sub, 2)}')
    print(f'  Total operación/mes: S/ {fmt(operacion, 2)}')

    print('\n2.3 Mensajería')
    print(f'  1 SMS = US$ {fmt(SMS_USD, 4)} = S/ {fmt(soles(SMS_USD), 2)} · cada 1 000 códigos por SMS: S/ {fmt(soles(1000 * SMS_USD))} (C-122)')

    print('\n3. Año 1 = desarrollo + 12 × (infraestructura + operación), sin mensajería')
    for nombre, inf in [('con el servidor con GPU', infra), ('sin el servidor con GPU (sin_ia)', infra_sin_gpu)]:
        anio = desarrollo + 12 * (inf + operacion)
        print(f'  {nombre}: S/ {fmt(desarrollo)} + 12 × (S/ {fmt(inf)} + S/ {fmt(operacion)}) = S/ {fmt(anio)}')

    print('\n6. Piloto de 3 meses con el prototipo actual (sin_ia, sin desarrollo nuevo ni pentest)')
    piloto = 3 * (infra_sin_gpu + operacion)
    print(f'  3 × (S/ {fmt(infra_sin_gpu)} + S/ {fmt(operacion)}) = S/ {fmt(piloto)}')
    print(f'  8 UIT (C-101) = S/ 44 000 · desarrollo: {fmt(desarrollo / 44000, 1)} veces ese tope')
