import { pipeline } from 'node:stream/promises';
import { createReadStream, createWriteStream } from 'node:fs';
import zlib from 'node:zlib';
import { access } from 'node:fs/promises';
import path from 'node:path';

console.log('#58. JavaScript homework example file');

/**
 * @param {string} filePath - Path to the file that needs to be compressed.
 * @returns {Promise<string>} Path to the compressed file.
 * @throws {Error} If the source file cannot be found, accessed, or read.
 * @throws {Error} If the compressed file cannot be created or written.
 */

/*
 *
 * #1
 *
 * Технічне завдання для розробки функції "compressFile"
 *
 * Задача:
 * Розробити асинхронну функцію, що використовує алгоритм Gzip для компресії заданого файлу.
 * Функція має генерувати унікальне ім'я для компресованого файлу, якщо файл з таким іменем вже існує,
 * та забезпечувати високий рівень надійності та безпеки процесу компресії.
 *
 * Функціональні вимоги:
 * 1. Вхідні параметри:
 *    - `filePath`: Шлях до файлу, який потрібно компресувати.
 *
 * 2. Вихідні дані:
 *    - Функція повертає шлях до компресованого файлу як рядок.
 *
 * 3. Унікальність:
 *    - Перевірка наявності існуючих файлів з таким самим іменем і створення унікального імені файлу
 *      шляхом додавання номера до існуючого імені, якщо необхідно.
 *
 * 4. Обробка помилок:
 *    - Функція має ідентифікувати та коректно обробляти помилки читання, запису та доступу до файлів.
 *    - В разі помилок, функція має повертати відповідні повідомлення про помилку або коди помилок,
 *      що дозволяють користувачеві або іншим частинам програми адекватно реагувати на такі ситуації.
 *
 * Технічні вимоги:
 * - Використання сучасних можливостей JavaScript (ES6+), включаючи асинхронні функції, стрімове API Node.js, та ESM
 *   для легкої інтеграції та тестування.
 * - Функція має бути написана таким чином, щоб її можна було експортувати та використовувати в інших частинах програми
 *   або тестових сценаріях.
 * - Забезпечення документації коду з описом параметрів, процесу роботи, виключень, які можуть бути сгенеровані,
 *   та прикладами використання.
 * - Підготовка функції для можливості легкого мокування та тестування за допомогою JEST.
 *
 */

async function createUniquePath(wantedPath) {
  const { dir, name, ext } = path.parse(wantedPath);
  let pathName = wantedPath;
  let i = 1;

  while (true) {
    try {
      await access(pathName);
      pathName = `${dir}/${name}(${i})${ext}`;
      i++;
    } catch {
      return pathName;
    }
  }

}

async function compressFile(filePath) {
  
  try {

    const resultPath = await createUniquePath(`${filePath}.gz`);

    await pipeline(
      createReadStream(filePath),
      zlib.createGzip(),
      createWriteStream(resultPath),
    );

    return resultPath
  } catch (err) {
    if (err.code === 'ENOENT') {
      throw new Error(`File not found: ${filePath}`, { cause: err });
    }
    if (err.code === 'EACCES') {
      throw new Error(`Permission denied: ${filePath}`, { cause: err });
    }
    if (err.code === 'EISDIR') {
      throw new Error(`Expected a file, got a directory: ${filePath}`, { cause: err });
    }
    throw err;
  }
}

/*
 *
 * #2
 *
 * Технічне завдання для розробки функції "decompressFile"
 *
 * Задача:
 * Розробити асинхронну функцію, яка використовує алгоритм Gzip для розпакування заданого компресованого файлу у вказане місце збереження. Функція має генерувати унікальне ім'я для розпакованого файлу, якщо файл з таким іменем вже існує, та забезпечувати високий рівень надійності та безпеки процесу розпакування.
 *
 * Функціональні вимоги:
 * 1. Вхідні параметри:
 *  - `compressedFilePath`: Шлях до компресованого файлу, який потрібно розпакувати.
 *  - `destinationFilePath`: Шлях, де буде збережено розпакований файл.
 *
 * 2. Вихідні дані:
 *  - Функція повертає шлях до розпакованого файлу як рядок.
 *
 * 3. Унікальність:
 *  - Перевірка наявності існуючих файлів з таким самим іменем і створення унікального імені файлу шляхом додавання номера до існуючого імені, якщо необхідно.
 *
 * 4. Обробка помилок:
 *  - Функція має ідентифікувати та коректно обробляти помилки читання, запису та доступу до файлів.
 *  - В разі помилок, функція має повертати відповідні повідомлення про помилку або коди помилок,
 *    що дозволяють користувачеві або іншим частинам програми адекватно реагувати на такі ситуації.
 *
 * Технічні вимоги:
 * - Використання сучасних можливостей JavaScript (ES6+), включаючи асинхронні функції, стрімове API Node.js, та ESM для легкої інтеграції та тестування.
 * - Функція має бути написана таким чином, щоб її можна було експортувати та використовувати в інших частинах програми або тестових сценаріях.
 * - Забезпечення документації коду з описом параметрів, процесу роботи, виключень, які можуть бути сгенеровані, та прикладами використання.
 * - Підготовка функції для можливості легкого мокування та тестування за допомогою JEST.
 *
 */

async function decompressFile(compressedFilePath, destinationFilePath) {
  try {

    const resultPath = await createUniquePath(`${destinationFilePath}`);

    await pipeline(
      createReadStream(compressedFilePath),
      zlib.createGunzip(),
      createWriteStream(resultPath),
    )

    return resultPath
  } catch (err) {
    if (err.code === 'ENOENT') {
      throw new Error(`File not found: ${compressedFilePath}`, { cause: err });
    }
    if (err.code === 'EACCES') {
      throw new Error(`Permission denied: ${compressedFilePath}`, { cause: err });
    }
    if (err.code === 'EISDIR') {
      throw new Error(`Expected a file, got a directory: ${compressedFilePath}`, { cause: err });
    }
    if (err.code === 'Z_DATA_ERROR') {
      throw new Error(`Not a valid gzip file: ${compressedFilePath}`, { cause: err });
    }
    throw err;
  }
}

// ! Перевірка роботи функцій стиснення та розпакування файлів
async function performCompressionAndDecompression() {
  try {
    const compressedResult = await compressFile('./files/source.txt')
    console.log(compressedResult)
    const decompressedResult = await decompressFile(compressedResult, './files/source_decompressed.txt')
    console.log(decompressedResult)
  } catch (error) {
    console.error('Error during compression or decompression:', error)
  }
}
performCompressionAndDecompression()

export { compressFile, decompressFile };
