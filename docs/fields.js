export const groups=[
 {form:0,owner:'STUDENT',title:'Unterricht',fields:[
 ['date','Datum','date'],['time','Zeit','text'],['teacher','Lehrperson','text'],['subject','Fach','text'],['class','Klasse','text'],['size','Klassengrösse','number'],
 ['topic','Unterrichtsthema'],['remarks','Bemerkungen zur Klasse']]},
 {form:0,owner:'STUDENT',title:'Beobachtungsfelder',fields:[
 ['attention','Lernaufmerksamkeit','','Kommunikation, Motivation, Interaktionen, Lenkung, Durchsetzungsvermögen, Freiwilligkeit, Identifikation'],
 ['methods','Unterrichtsmethoden','','Unterrichtsformen, Methodenvielfalt, Lernkontrollen, Übungen, Aufträge, Veranschaulichung, Medien'],
 ['content','Lehrinhalte','','Sachkenntnis, Vernetzung, Klarheit, Struktur, Lernziele'],
 ['social','Soziale Aspekte','','Engagement, Flexibilität, Unparteilichkeit, Vorbildwirkung, Sensibilität'],
 ['impression','Gesamteindruck'],['outline','Skizze über den Ablauf der Lektionen']]},
 {form:0,owner:'TEACHER',title:'Feedback mit der Praktikumslehrperson',fields:[
 ['talk','Besprochen am','date'],['agreementDate','Datum der Vereinbarung','date'],['feedback','Bemerkungen der Praktikumslehrperson'],['mentorSign','Bestätigung Praktikumslehrperson (Name)','text']]},
 {form:0,owner:'STUDENT',title:'Vereinbarung',fields:[['studentSign','Bestätigung Schüler*in (Name)','text']]},
 {form:1,owner:'TEACHER',title:'Praktikumswoche',fields:[
 ['from','Zeitraum von','date'],['to','bis','date'],['mentor','Name Lehrperson','text'],['pupil','Name Schüler*in','text'],['place','Schulort','text'],['grade','Klasse','text'],['week','Unterrichtsthemen (Wochenthema)'],['overall','Gesamteindruck über die Schülerin bzw. den Schüler']]},
 {form:1,owner:'TEACHER',title:'Beobachtungsfelder',fields:[
 ['behaviour','Allgemeines Verhalten','','Kommunikation, Motivation, Interaktionen, Freiwilligkeit, Identifikation'],
 ['job','Fragestellung des Lehrberufsalltages','','Interesse, Offenheit, Neugier, konstruktive Ideen, Mitwirken'],
 ['team','Soziale Aspekte','','Engagement, Flexibilität, Vorbildwirkung, Sensibilität, Teamfähigkeit'],
 ['help','Unterrichtsassistenz','','Unterrichtsaufbau und -entwicklung, Ablaufprozess, Gestaltung, Wirkung']]},
 {form:1,owner:'TEACHER',title:'Abschluss',fields:[['end','Datum','date'],['signature','Bestätigung Praktikumslehrperson (Name)','text']]}
]
