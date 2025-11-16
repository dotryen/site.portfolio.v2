<?php

// DEFINITION (NEW AND COMPLICATED)
// this one would be cool and would allow automatic printing of elements but honestly im too lazy and i want this website done

class SchemaDefinition {
    public string $defaultName;

    public SchemaTable $rootSchema;
    public array $allTables;
    
    function __construct($path) {
        $text = file_get_contents($path);
        $data = json_decode($text);
        $this->defaultName = $data->name;
        
        foreach ($data->schema as $key => $value) {
            
        }
    }
    
    private function CreateTable(mixed $data) {
        
    }
    
    private function CreateNode(SchemaNode $parent, mixed $data) {
        
    }
}

class SchemaNode {
    public SchemaNode $parent;
    public bool $isTable;
    public SchemaTable $table;
    
    public array $elements;
    public array $children;
}

class SchemaTable {
    public array $elements;
}

class ElementArrayDefinition {
    public string $name;
    public string $elementKind;
    public mixed $element;
}

class ElementDefinition {
    public int $id;
    public string $name;
    public mixed $data;
}

// OLD

class SchemaMono {
    public string $defaultName;
    public array $fields;
    public array $subTables;
    
    function __construct($path) {
        $text = file_get_contents($path);
        $data = json_decode($text);
        $this->defaultName = $data->name;
        
        $this->fields = [];
        $this->subTables = [];
        foreach ($data->schema as $key => $value) {
            if (isset($value->type)) {
                $type = $value->type;
                if ($type === "array") {
                    $this->subTables[$key] = new ElementArray($value);
                    continue;
                }
            }
            
            $this->fields[$key] = new Element($key, $value);
        }
    }
    
    // CREATE
    public function CreateHandle(string|null $name = null) {
        return $this->CreateHandleInternal((string)($name ?? $this->defaultName));
    }
    
    public function CreateTables(mysqli $conn, string|null $name = null) {
        $name = $name ?? $this->defaultName;
        
        $conn->query("START TRANSACTION;");
        
        try {
            $this->CreatePrimaryTable($conn, $name);
            foreach ($this->subTables as $key => $data) {
                $this->CreateSubTable($conn, $name, $name . "_$key", $data);
            }

            $conn->query("COMMIT;");
        } catch (Exception $ex) {
            $conn->query("ROLLBACK;");
            error_Log($ex->getMessage());
        }
        
        return $this->CreateHandleInternal((string)$name);
    }
    
    private function CreateHandleInternal(string $name) {
        return new SchemaHandle($this, $name);
    }
    
    private function CreatePrimaryTable(mysqli $conn, string $name) {
        $columns = [];
        $indexes = [];

        $columns[] = "id int UNSIGNED NOT NULL AUTO_INCREMENT";
        $indexes[] = "PRIMARY KEY (id)";

        foreach ($this->fields as $column => $element) {
            $lengthStr = $element->length === -1 ? "" : "($element->length)";
            $nullStr = $element->nullable ? "" : " NOT NULL";
            $defaultStr = $element->default !== null ? " DEFAULT $element->default" : "";
            
            $str = "$column $element->sqlType$lengthStr$nullStr$defaultStr";
            error_log($str);
            $columns[] = $str;
        }
        
        // foreach ($this->subTables as $column => $element) {
        //     $columns[] = $column . "_Count int UNSIGNED NOT NULL DEFAULT 0";
        // }
        
        $combined = array_merge($columns, $indexes);
        $strResult = implode(", ", $combined);
        
        $query = "CREATE TABLE $name ($strResult);";
        // print($query);
        
        $result = $conn->query($query);
        if (!$result) {
            return false;
        }
        return true;
    }
    
    private function CreateSubTable(mysqli $conn, string $name, string $tableName, ElementArray $data) {
        $columns = [];
        $indexes = [];

        $columns[] = "id int UNSIGNED NOT NULL AUTO_INCREMENT";
        $indexes[] = "PRIMARY KEY (id)";
        
        $columns[] = "parentID int UNSIGNED NOT NULL";
        $indexes[] = "FOREIGN KEY (parentID) REFERENCES $name(id) ON DELETE CASCADE ON UPDATE RESTRICT";
        
        foreach ($data->elements as $key => $element) {
            if ($element->type === "pointer") {
                $target = $element->target;

                $columns[] = "targetID int UNSIGNED NOT NULL";
                $indexes[] = "FOREIGN KEY (targetID) REFERENCES $target(id) ON DELETE CASCADE ON UPDATE RESTRICT";
            } else {
                $lengthStr = $element->length === -1 ? "" : "($element->length)";
                $nullStr = $element->nullable ? "" : " NOT NULL";
                $defaultStr = $element->default !== null ? " DEFAULT $element->default" : "";

                $columns[] = "$element->name $element->sqlType$lengthStr$nullStr$defaultStr";
            }
        }
        

        $combined = array_merge($columns, $indexes);
        $strResult = implode(", ", $combined);
        
        $query = "CREATE TABLE $tableName ($strResult);";

        $result = $conn->query($query);
        if (!$result) {
            return false;
        }
        return true;
    }
}

// HANDLES

class SchemaHandle {
    private SchemaMono $schema;
    private string $name;
    private mixed $handleResult;
    
    function __construct(SchemaMono $schema, string $name) {
        $this->schema = $schema;
        $this->name = $name;
    }
    
    // SELECT
    // TODO: ADD RESOLVE PARAMETER
    public function &SelectAll(mysqli $conn, array $columns = null) {
        $handle = new SelectHandle($this->name);
        $this->handleResult = $handle->Select($conn, $columns);
        $this->AddSubHandles($conn);
        $this->AddFlags();
        return $this->handleResult;
    }
    
    public function &SelectID(mysqli $conn, int $id, array $columns = null) {
        $handle = new SelectHandle($this->name, "id", $id);
        $this->handleResult = $handle->Select($conn, $columns);
        $this->AddSubHandles($conn, true);
        $this->AddFlags();
        return $this->handleResult[0];
    }
    
    private function AddSubHandles(mysqli $conn, bool $resolve = false) {
        foreach ($this->handleResult as $index => $value) {
            foreach ($this->schema->subTables as $subTableID => $subTable) {
                $handle = null;
                
                if ($subTable->elements[0]->type === "pointer") {
                    $pointerTarget = $subTable->elements[0]->target;
                    $handle = new SelectHandle($this->GetSubtableName($subTableID), "parentID", $value["id"], function(&$result) use ($index, $subTableID, $pointerTarget, $conn) {
                        // TODO: USE INNER JOIN
                        $this->handleResult[$index][$subTableID] = [];
                        foreach ($result as $innerIndex => $item) {
                            $pointerHandle = new SelectHandle($pointerTarget, "id", $item["targetID"], function(&$result) use ($index, $innerIndex, $subTableID) {
                                $this->handleResult[$index][$subTableID][$innerIndex] = $result[0];
                            });
                            $pointerHandle->Select($conn);
                        }
                        
                    });
                } else {
                    $handle = new SelectHandle($this->GetSubtableName($subTableID), "parentID", $value["id"], function(&$result) use ($index, $subTableID) {
                        $this->handleResult[$index][$subTableID] = $result;
                    });
                }
                
                $this->handleResult[$index][$subTableID] = $handle;
                if ($resolve) $handle->Select($conn);
            }
        }
    }
    
    private function AddFlags() {
        foreach ($this->schema->fields as $field) {
            if ($field->type !== "flags") continue;
            
            foreach ($this->handleResult as $index => $value) {
                $original = $this->handleResult[$index][$field->name];
                $this->handleResult[$index][$field->name] = new FlagHelper($original, $field->values);
            }
        }
    }
    
    // ADD/UPDATE/DELETE // ASSOCIATIVE ARRAYS MUST BE USED
    public function Add(mysqli $conn, array $data) {
        $conn->query("START TRANSACTION;");
        
        // ADD TO MAIN TABLE
        $names = [];
        $values = [];
        
        foreach ($this->schema->fields as $element) {
            if (!isset($data[$element->name])) continue;
            
            $names[] = $element->name;
            $values[] = $element->EscapeValue($data[$element->name]);
        }
        
        $namesStr = implode(", ", $names);
        $valuesStr = implode(", ", $values);
        $insertResult = $conn->query("INSERT INTO $this->name ($namesStr) VALUES ($valuesStr);");
        
        $newId = $conn->insert_id;
        
        // INSERT SUBTABLES
        foreach ($this->schema->subTables as $subTableID => $subTableData) {
            if (!isset($data[$subTableID])) continue;

            foreach ($data[$subTableID] as $entry) {
                $names = [];
                $values = [];

                $names[] = "parentID";
                $values[] = $conn->insert_id;

                foreach ($subTableData->elements as $element) {
                    if (!isset($entry[$element->name])) continue;

                    $names[] = $element->name;
                    $values[] = $element->EscapeValue($entry[$element->name]);
                }

                $subTableName = $this->GetSubtableName($subTableID);
                $namesStr = implode(", ", $names);
                $valuesStr = implode(", ", $values);
                print("INSERT INTO $subTableName ($namesStr) VALUES ($valuesStr);");
                $conn->query("INSERT INTO $subTableName ($namesStr) VALUES ($valuesStr);");
            }
        }
        
        $conn->query("COMMIT;");
        
        return $newId;
    }
    
    public function Update(mysqli $conn, int $id, array $data) {
        $conn->query("START TRANSACTION;");
        
        foreach ($this->schema->subTables as $subTableID => $subTableData) {
            if (!isset($data[$subTableID])) continue; // check if subtable exists
            $subtableName = $this->GetSubtableName($subTableID);

            foreach ($data[$subTableID] as $entryId => $entry) { // go through entries
                if (!isset($entry["OP"])) continue; // each subtable entry must have an operation
                $operation = $entry["OP"];

                $names = [];
                $values = [];

                foreach ($subTableData->elements as $element) {
                    if (!isset($entry[$element->name])) continue;

                    $names[] = $element->name;
                    $values[] = $element->EscapeValue($entry[$element->name]);
                }
                
                if ($subTableData->IsPointerArray()) {
                    $names[] = "targetID";
                    $values[] = $entryId;
                }

                switch ($operation) {
                    case "ADD": {
                        $namesStr = implode(", ", $names);
                        $valuesStr = implode(", ", $values);
                        $conn->query("INSERT INTO $subtableName (parentID, $namesStr) VALUES ($id, $valuesStr);");
                        break;
                    }
                    case "DELETE": {
                        $conn->query("DELETE FROM $subtableName WHERE id = $entryId");
                        break;
                    }
                    case "UPDATE": {
                        $str = implode(" ,", array_map(function($k, $v) { return "$k = $v"; }, $names, $values));
                        $conn->query("UPDATE $subtableName SET $str WHERE id = $entryId;");
                        break;
                    }
                }
            }
        }
        
        // MAIN FIELDS
        $sets = [];
        
        foreach ($this->schema->fields as $element) {
            if (!isset($data[$element->name])) continue;

            $value = $element->EscapeValue($data[$element->name]);
            $sets[] = "$element->name = $value";
        }
        
        if (count($sets) > 0) {
            $setsStr = implode(", ", $sets);
            $conn->query("UPDATE $this->name SET $setsStr WHERE id = $id;");
        }
        
        $conn->query("COMMIT;");
    }
    
    public function Delete(mysqli $conn, int $id) {
        $conn->query("START TRANSACTION;");
        $conn->query("DELETE FROM $this->name WHERE id = $id;");
        
        foreach ($this->schema->subTables as $subTableID => $subTableData) {
            $subtableName = $this->GetSubtableName($subTableID);
            $conn->query("DELETE FROM $subtableName WHERE parentID = $id;");
        }
        
        $conn->query("COMMIT;");
    }
    
    public function GetSubtableName(string $subtableID) {
        return $this->name . "_$subtableID";
    }
    
    // PRINT ELEMENTS
    // TODO: ADD PRINTING
}

class SelectHandle {
    private string $target;
    private string $idName;
    private int $id;
    private mixed $event;

    function __construct($target, $idName = "", $id = -1, $event = null) {
        $this->target = $target;
        $this->idName = $idName;
        $this->id = $id;
        $this->event = $event;
    }

    public function Select(mysqli $conn, array $columns = null) {
        $select = $columns === null ? "*" : implode(", ", $columns);
        $condition = $this->id === -1 ? "" : " WHERE $this->idName = $this->id";

        $result = $conn->query("SELECT $select FROM $this->target$condition");

        return $this->SelectEnd($result);
    }

    private function SelectEnd($result) {
        if ($result === false) {
            return false;
        }
        $data = $result->fetch_all(MYSQLI_ASSOC);
        if ($this->event !== null) {
            $ptr = $this->event;
            $ptr($data);
        }
        return $data;
    }
}

// ELEMENTS

class ElementArray {
    public string $elementType = "";
    public array $elements;
    
    function __construct($data) {
        $this->elementType = $data->elementType;
        
        if ($this->elementType === "schema") {
            $this->elements = [];
            foreach ($data->element as $key => $value) {
                $this->elements[] = new Element($key, $value);
            }
        } else {
            $this->elements = [ new Element("element", $data->element) ];
        }
    }
    
    public function IsPointerArray() {
        return $this->elements[0]->type === "pointer";
    }
}

class Element {
    public string $name = "";
    public string $comment = "";
    public bool $hidden = false;
    
    // Type stuffs
    public string $type = "varchar";
    public string $sqlType = "varchar";
    public int $length = 100;
    public bool $nullable = false;
    public mixed $default = null;
    
    // specific stuffs
    public string $target = "";
    public bool $escape = true;
    public bool $escapeDefault = true;
    public array $values = [];
    
    function __construct($name, $data) {
        $this->name = $name;
        
        if (isset($data->type)) {
            $this->type = $data->type;
            $this->length = -1;
            
            $sqlType = $this->type;
            
            if ($this->type === "enum") {
                $this->values = $data->values;
                $arr = $data->values;
                
                array_walk($arr, function (&$value) { $value = "'$value'"; });
                $str = implode(", ", $arr);
                $sqlType = "ENUM($str)";
            }
            if ($this->type === "int") {
                $this->escape = false;
            }
            if ($this->type === "date") {
                $this->escape = true;
            }
            if ($this->type === "flags") {
                $sqlType = "int";
                $this->escape = false;
                
                $this->values = $data->values;
            }
            
            $this->sqlType = $sqlType;
        }
        if (isset($data->length)) {
            $this->length = $data->length;
        }
        if (isset($data->nullable)) {
            $this->nullable = $data->nullable;
        }
        if (isset($data->escape)) {
            $this->escape = $data->escape;
            $this->escapeDefault = $data->escape;
        }
        if (isset($data->escapeDefault)) {
            $this->escapeDefault = $data->escapeDefault;
        }
        if (isset($data->default)) {
            $this->default = $data->default;
            if ($this->escapeDefault === true) {
                $this->default = "'$this->default'";
            }
        }
        if (isset($data->target)) {
            $this->target = $data->target;
        }
        if (isset($data->comment)) {
            $this->comment = $data->comment;
        }
        if (isset($data->hidden)) {
            $this->hidden = $data->hidden;
        }
    }
    
    public function EscapeValue($value) {
        return $this->escape ? "'$value'" : "$value";
    }
    
    public function CreateInput($currentValue) {
        if ($this->hidden) return;
        
        $human = ucwords(preg_replace('/([a-z])([A-Z])/s','$1 $2', $this->name));
        echo("<label for='$this->name'>$human: </label>");
        echo("<br>");
        
        switch ($this->type) {
            case "enum": {
                echo("<select name='$this->name'>");
                foreach ($this->values as $value) {
                    $valueHuman = ucwords($value);
                    echo("<option value='$value'>$valueHuman</option>");
                }
                echo("</select>");
                break;
            }
            case "longtext": {
                echo("<textarea name='$this->name'>$currentValue</textarea>");
                break;
            }
        }
    }
    
    public function AddToTable(array &$columns, array &$indexes) {
        switch ($this->type) {
            case "pointer": {
                $columns[] = "targetID int UNSIGNED NOT NULL";
                $indexes[] = "FOREIGN KEY (targetID) REFERENCES $this->target(id) ON DELETE CASCADE ON UPDATE RESTRICT";
                break;
            }
        }
    }
}

class FlagHelper {
    public int $raw;
    public array $flagNames;
    
    function __construct(int $raw, array $flagNames) {
        $this->raw = $raw;
        $this->flagNames = $flagNames;
    }
    
    public function Has(string $name) {
        $index = array_search($name, $this->flagNames);
        if ($index === false) return false;
        if ($this->raw & (1 << $index)) {
            return true;
        }
        return false;
    }
    
    public function GetMask(string $name) {
        $index = array_search($name, $this->flagNames);
        if ($index === false) return 0;
        return 1 << $index;
    }
}
