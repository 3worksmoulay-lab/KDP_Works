# Technical Notice: Nested JSON Localization & Configuration Workflow (`strings.json`)

**Date:** January 1, 2027  
**Target File:** `D:\0.GitHub\KDP_Works\data\strings.json`  
**Tools:** Microsoft Excel (Power Query M & VBA Macro)

---

## 1. Overview
To safely edit deeply nested JSON configuration and localization files in Excel without corrupting object hierarchies, mixed arrays, or UTF-8 encoding, a two-stage **Flatten-and-Rebuild** workflow has been implemented:
1. **Import & Flatten (Power Query):** Recursively converts nested JSON objects and arrays into a flat, 3-column Excel Table (`Key`, `Value`, `Type`).
2. **Reconstruct & Export (VBA):** Parses the flattened paths back into their exact nested JSON tree structure and writes a clean, BOM-free UTF-8 `.json` file.

---

## 2. Power Query M Transformation Script
The following M script recursively traverses any nested JSON structure using pipe-delimited (`|`) key paths while recording each leaf node's original data type (`string`, `number`, `boolean`, `null`, `empty_array`, `empty_object`).

```powerquery
let
    // Update the file path below when targeting a different JSON file
    Source = Json.Document(File.Contents("D:\0.GitHub\KDP_Works\data\strings.json"), 65001),

    GetTypeLabel = (v as any) as text =>
        if v = null then "null"
        else if Value.Is(v, type number) then "number"
        else if Value.Is(v, type logical) then "boolean"
        else "string",

    FlattenJson = (val as any, prefix as text) as list =>
        if val is record then
            if Record.FieldCount(val) = 0 then
                { [Key = prefix, Value = "", Type = "empty_object"] }
            else
                List.Combine(
                    List.Transform(
                        Record.FieldNames(val),
                        (k) => @FlattenJson(Record.Field(val, k), if prefix = "" then k else prefix & "|" & k)
                    )
                )
        else if val is list then
            if List.IsEmpty(val) then
                { [Key = prefix, Value = "", Type = "empty_array"] }
            else
                List.Combine(
                    List.Transform(
                        {0 .. List.Count(val) - 1},
                        (i) => @FlattenJson(val{i}, prefix & "|" & Text.From(i))
                    )
                )
        else
            { [Key = prefix, Value = if val = null then "" else Text.From(val), Type = GetTypeLabel(val)] },

    FlattenedList = FlattenJson(Source, ""),
    #"Converted to Table" = Table.FromList(FlattenedList, Splitter.SplitByNothing(), null, null, ExtraValues.Error),
    #"Expanded Columns" = Table.ExpandRecordColumn(#"Converted to Table", "Column1", {"Key", "Value", "Type"}, {"Key", "Value", "Type"}),
    #"Changed Type" = Table.TransformColumnTypes(#"Expanded Columns", {{"Key", type text}, {"Value", type text}, {"Type", type text}})
in
    #"Changed Type"
```

---

## 3. VBA Reconstruction & Export Logic
Rather than relying on Excel's native export tools (which cannot output nested JSON), the workbook uses a custom VBA module (`ExportAnyNestedJson`) built around four core stages:

1. **Dynamic Table Detection:** Automatically identifies the active Excel Table (`ActiveCell.ListObject`) where the user's cursor is placed, making the macro reusable across multiple flattened JSON tables in the workbook.
2. **In-Memory Tree Construction (`Scripting.Dictionary`):** Iterates row by row through the table, splitting each pipe-delimited `Key` path (`e.g., hero|formatBadges|0|label`) into a `String` array (`parts()`) and recursively building nested `Scripting.Dictionary` nodes down to each leaf value and its recorded `Type`.
3. **Recursive JSON Serialization & Array Detection:**
   * Inspects the keys of every dictionary node. If all keys are sequential zero-based integers (`0, 1, 2...`), the node is serialized as a JSON array (`[ ... ]`); otherwise, it is serialized as a JSON object (`{ ... }`).
   * Formats leaf values according to their `Type` column (leaving `number`, `boolean`, and `null` unquoted, while wrapping `string` values in double quotes).
   * Escapes special characters (`\`, `"`, line breaks, and tabs) inside HTML strings and text fields so the output remains valid JSON.
4. **BOM-Free UTF-8 File Output (`ADODB.Stream`):** Writes the serialized JSON string to a UTF-8 text stream, skips the first 3 bytes to strip the UTF-8 Byte Order Mark (BOM), and saves the clean binary output via a native Windows **Save As** dialog box.

---

## 4. Recommendations for Contributors & Future Updates
To prevent data loss or schema corruption when updating JSON files through this workbook, all contributors must follow these rules:

* **Follow the Strict 4-Step Edit Cycle:**
  1. **Sync First:** Before making any edits in Excel, run **Data > Refresh All** so Power Query pulls the latest version of the `.json` file from disk/Git.
  2. **Edit Safely:** Modify cells in the **`Value`** column only. Never alter existing paths in the **`Key`** column unless intentionally restructuring the JSON schema.
  3. **Export Immediately:** Click inside the table and run **`ExportAnyNestedJson`** (`Alt + F8`) to write changes back to the `.json` file.
  4. **Save Workbook:** Save the `.xlsm` file after exporting.
* **Never Refresh Mid-Edit:** Do **not** click **Refresh All** while you have unexported edits in the Excel table—Power Query will overwrite your worksheet changes with the older file on disk.
* **Adding or Removing Array Items:**
  * To **add** an item to a JSON array (e.g., `formats|items`), duplicate the rows of the last item and increment its index sequentially (e.g., `2` $\rightarrow$ `3`).
  * To **delete** an item, remove its rows and re-number any subsequent indices so there are **no gaps** (`0, 1, 2...`). Non-sequential indices will cause the exporter to treat the array as a keyed object instead of a list.
* **Preserve the `Type` Column:** When adding new rows manually, always populate the **`Type`** column (`string`, `number`, `boolean`, or `null`) so the serializer outputs valid JSON types.
* **Version Control Check:** Always review the `git diff` on `strings.json` after exporting from Excel to verify that only intended text or structural changes are committed.