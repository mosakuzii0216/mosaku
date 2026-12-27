import { mori } from "./mori";
import { asa } from "./asa";
import { hiru } from "./hiru";
import { yoru } from "./yoru";
import { misaki } from "./misaki";
import { yaei } from "./yaei";
import { soko } from "./soko";
import { komichi } from "./komichi";

// テーマの一覧。テーマを足すときはフォルダを1つ作って、ここに1つ足す。
// 玄関の霧の森を先頭に、暁の丘・昼の縁側・夜の書斎と一日の順に並べ、
// 一日の外にあるテーマ(岬の灯台など)は、そのあとに足していく
export const THEME_LIST = [mori, asa, hiru, yoru, misaki, yaei, komichi, soko];
