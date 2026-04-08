import { config } from '@npwd/config/server';
import { DbInterface } from '@npwd/database';

export class _PlayerRepo {
  async fetchIdentifierFromPhoneNumber(phoneNumber: string): Promise<string | null> {
    const query = `SELECT ${config.database.identifierColumn} FROM ${config.database.playerTable} WHERE ${config.database.phoneNumberColumn} = ?`;
    const [results] = await DbInterface._rawExec(query, [phoneNumber]);
    return (results as any[])[0]?.[config.database.identifierColumn] || null;
  }

  async fetchPhoneNumberFromIdentifier(identifier: string) {
    const query = `SELECT ${config.database.phoneNumberColumn} FROM ${config.database.playerTable} WHERE ${config.database.identifierColumn} = ?`;

    const [results] = await DbInterface._rawExec(query, [identifier]);
    return (results as any[])[0][config.database.phoneNumberColumn] || null;
  }

  /**
   * Persist a player's phone number to the player table.
   * Called on character/player unload to guard against frameworks that reset
   * the phone number column during their own unload routines (issue #1141).
   */
  async savePhoneNumber(identifier: string, phoneNumber: string): Promise<void> {
    const query = `UPDATE ${config.database.playerTable} SET ${config.database.phoneNumberColumn} = ? WHERE ${config.database.identifierColumn} = ?`;
    await DbInterface._rawExec(query, [phoneNumber, identifier]);
  }
}

export const PlayerRepo = new _PlayerRepo();
