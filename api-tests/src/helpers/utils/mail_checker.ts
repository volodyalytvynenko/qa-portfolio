import Imap             from 'imap';
import { colorPrint }   from './env_vars';

async function getLastMailCode (mailUser: string, mailPassword: string, mailHost: string, mailPort: number) {
  
  const imapConfig: Imap.Config = {
    user:         mailUser,
    password:     mailPassword,
    host:         mailHost,
    port:         mailPort,
    tls:          true,
    connTimeout:  15000,
    authTimeout:  10000
  };
  
  const topicToSearch = 'account activation';
  
  const imap = new Imap(imapConfig);
  
  function openInbox(cb: (err: Error | null, box: Imap.Box) => void) {
    imap.openBox('INBOX', true, cb);
  }

  async function extractSixDigitNumber(html: string): Promise<string | null> {
    const regex = />(\d{6})</;
    const match = html.match(regex);
    return match ? match[1] : null;
  }

  
  function searchAndFetchLatestEmail() {
    return new Promise<string | null>((resolve, reject) => {
      openInbox((err, box) => {
        if (err) {
          reject(err);
          return;
        }
  
        imap.search(['UNSEEN', ['SUBJECT', topicToSearch]], (searchErr: any, results: any) => {
          if (searchErr) {
            reject(searchErr);
            return;
          }
  
          const latestEmailUID = results[results.length - 1];
          const f = imap.fetch(latestEmailUID, { bodies: '' });
  
          f.on('message', (msg, seqno) => {
            const parts: any[] = [];
  
            msg.on('body', (stream) => {
              stream.on('data', (chunk) => {
                parts.push(chunk.toString('utf8'));
              });
            });
  
            msg.once('end', async () => {
              const emailBody = parts.join('');
              const sixDigitNumber = await extractSixDigitNumber(emailBody);
              resolve(sixDigitNumber);
            });
          });
  
          f.once('error', (fetchErr) => {
            reject(fetchErr);
          });
  
          f.once('end', () => {
            imap.end();
          });
        });
      });
    });
  }
  
  return new Promise<string | null>(async (resolve, reject) => {
    imap.once('ready', async () => {
      try {
        const sixDigitNumber = await searchAndFetchLatestEmail();
        resolve(sixDigitNumber);
      } catch (err) {
        console.error(err);
        reject(err);
      } finally {
        imap.end();
      }
    });

    imap.once('error', (err: any) => {
      console.error(err);
      reject(err);
    });

    imap.once('end', async () => {
      await colorPrint('Connection ended');
    });

    imap.connect();
  });
}



export { getLastMailCode };