import {
  labAdminGateBrute,
  labBankCorpSqli,
  labNetMonRce,
  labShopMartIdor,
  labSocialBlogXss,
} from "./labs-e";
import { rooms } from "./rooms";
import type { Lab, Room } from "./types";

export const interactiveLabs: Lab[] = [
  labBankCorpSqli,
  labSocialBlogXss,
  labShopMartIdor,
  labNetMonRce,
];

export const interactiveRooms: Room[] = rooms.filter((room) => room.id !== "room-admingate");

export const labsInteractive: Lab[] = [...interactiveLabs, labAdminGateBrute];

export const getInteractiveLab = (id: string) => labsInteractive.find((lab) => lab.id === id);

export const getInteractiveRoom = (id: string) => interactiveRooms.find((room) => room.id === id);
