# El Manifiesto B2B Handshake

**Olvidemos las listas negras. Hagamos listas blancas.**
**Menos ruido. Mejores conversaciones.**

Durante años, la forma de hacer negocios entre empresas se rompió por ambos lados.

Por un lado, la prospección se convirtió en volumen ciego: miles de mensajes genéricos enviados sin contexto, prometiendo capacidades que no existen y persiguiendo a quienes nunca pidieron ser contactados. Por el otro, las empresas levantaron muros: filtros, formularios eternos, buzones ignorados y silencio como respuesta por defecto.

Hoy, con agentes de inteligencia artificial capaces de buscar, filtrar y negociar en segundos, repetir ese modelo solo va a multiplicar el ruido.

Nosotros elegimos otra regla del juego.

Creemos que el comercio B2B funciona mejor cuando la intención es explícita, las capacidades son verificables y el tiempo de ambas partes se respeta por diseño. Por eso declaramos los **6 principios del B2B Handshake**:

1. **Listas blancas sobre listas negras.**
   En lugar de escondernos detrás de bloqueos, declaramos abiertamente qué necesitamos resolver y qué conversaciones sí queremos tener.
2. **Pruebas verificables sobre promesas comerciales.**
   No decimos "hacemos de todo". Publicamos únicamente capacidades reales respaldadas por evidencia pública, enlaces verificables y estándares comprobables.
3. **Piel en el juego sobre el oportunismo.**
   Lo que ofrecemos tiene compromiso en el tiempo. No cambiamos nuestra oferta cada semana según lo que el interlocutor quiera escuchar.
4. **Reciprocidad con plazos claros sobre el *ghosting*.**
   Quien abre la puerta se compromete a responder dentro de un plazo declarado (SLA). Quien toca la puerta acepta un ritmo humano: sin ráfagas, sin spam y con un máximo de una conversación mensual (30 días) si no es el momento.
5. **Identidad criptográfica sobre la suplantación.**
   Cada declaración vive en nuestro propio dominio (`/.well-known/b2b-handshake.json`), firmada digitalmente y vinculada por DNS. Ni humanos ni agentes tienen que adivinar si hablan con la empresa real.
6. **Agentes que filtran para que los humanos conversen.**
   Usamos inteligencia artificial para validar compatibilidad, leer reglas y descartar lo irrelevante antes del primer mensaje, para que cuando dos personas se sienten a hablar, la conversación ya tenga sentido.

---

### Cadencia en simple

- **Seguimientos de una conversación abierta:** máximo 1 seguimiento, con al menos **7 días** entre mensajes (`follow_up_delay_days: 7`).
- **Tras un rechazo o cierre confirmado:** **30 días** de enfriamiento antes de re-iniciar contacto (`rejection_cooldown_days: 30`, recomendación oficial del protocolo).

### Cómo sumarse

Este manifiesto no pertenece a una plataforma cerrada ni requiere intermediarios. Cualquier empresa, estudio o profesional independiente puede publicar su archivo `/.well-known/b2b-handshake.json`, firmarlo con su propio dominio y declarar sus reglas de juego.

---

*Manifiesto técnico (`B2B-HM/0.1`): `/.well-known/b2b-handshake.json` · Sello criptográfico de dominio: registro DNS TXT `_b2b-hm.<dominio>` (Ed25519) · Trazabilidad e historial: `/.well-known/b2b-changelog.json`*
