// RESPONSABLES: A (escribe el motor) y D (escribe los tests). Probar con posiciones armadas a mano.
import test from 'node:test';

test.todo('captura obligatoria global');
test.todo('cadena de captura hasta agotar');
test.todo('no se cambia de turno a mitad de cadena');
test.todo('promocion al terminar el turno');
test.todo('ausencia de acciones: pierde quien no puede mover');
test.todo('contador de no progreso se reinicia con captura o promocion');
test.todo('empate a los 40 plies; la victoria tiene prioridad');
test.todo('applyMove no modifica el estado original');
