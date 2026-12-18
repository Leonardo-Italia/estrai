# Estrai

Estrai è una piccola app web per generare numeri casuali da più intervalli con un solo clic. Ogni gruppo ha i propri estremi inclusi, una quantità e regole per parità, ripetizioni e ordinamento. Puoi salvare le configurazioni e le serie estratte nel browser.

Non richiede account, backend o dipendenze. I numeri sono generati nel browser tramite Web Crypto; lo storico resta sul dispositivo e non è sincronizzato. Se cancelli i dati del sito, perdi i salvataggi.

## Avvio

Dalla cartella del progetto, esegui `python3 -m http.server 8000` e apri <http://localhost:8000>. Per ospitarla online basta un server statico con HTTPS. Su Android puoi aggiungere un'icona alla schermata Home dal menu del browser.

## Licenza e manutenzione

Il codice è rilasciato sotto [licenza MIT](LICENSE). Puoi usarlo, modificarlo, ridistribuirlo e farne un fork nel rispetto della licenza. Il progetto non verrà mantenuto: non sono previsti aggiornamenti o supporto e non si accettano contributi o pull request. Se vuoi svilupparlo ulteriormente, fallo nel tuo fork.
