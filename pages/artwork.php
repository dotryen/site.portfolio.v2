<?php
require_once "./secrets.php";
require_once "./schemas/schema.php";

const PREFIX = "art";
const SEPARATOR = "_";
const DISABLED_FILTERS = [ "ExcessiveViolence", "Nsfw" ];

function Comparison($first, $second) {
    $firstTime = strtotime($first["dateCreated"]);
    $secondTime = strtotime($second["dateCreated"]);
    return $secondTime - $firstTime;
}

function FixURL($url) {
    // return $url;
    return str_replace("http://127.0.0.1/", "/", $url);
}

function CreateID(...$elements) {
    array_unshift($elements, PREFIX);
    return implode(SEPARATOR, $elements);
}

function ToColor($rating) {
    switch ($rating) {
        case "safe": {
            return "limegreen";
        }
        case "suggestive": {
            return "yellow";
        }
        case "mature": {
            return "orange";
        }
        case "explicit": {
            return "red";
        }
    }
}

function WarningText($helper) {
    $arr = [];
    if ($helper->Has("ExcessiveViolence")) {
        $arr[] = "EX_VIOLENCE";
    } else if ($helper->Has("Violence")) {
        $arr[] = "VIOLENCE";
    }
    
    if ($helper->Has("Nsfw")) {
        $arr[] = "NSFW";
    } else if ($helper->Has("Suggestive")) {
        $arr[] = "SUGGESTIVE";
    }
    
    return implode(" // ", $arr);
}

$conn = new mysqli(SQL_SERVER, SQL_USER, SQL_PASSWORD, SQL_DATABASE);
if ($conn->connect_error) {
    exit("bitch");
}

$schema = new SchemaMono("./schemas/art.json");
$handle = $schema->CreateHandle();

$data = &$handle->SelectAll($conn);
foreach ($data as &$item) {
    $item["media"]->Select($conn); // resolve ahead of time
}

usort($data, "Comparison");

$categoryYear = -1;
?>

<div class="pageTitle container vertical centered">
    <div class="content container vertical">
        <h1>.ARTWORK</h1>
        <p>.FILTERS</p>
        <div class="filters container vertical">
            <?php foreach ($schema->fields["warnings"]->values as $key => $value) {
                $checked = !in_array($value, DISABLED_FILTERS) ? "checked" : "";
                ?>
                <label class="filter container">
                    <input id="<?php echo $value ?>" mask="<?php echo 1 << $key ?>" type="checkbox" <?php echo $checked ?>>
                    <span class="check"></span>
                    <?php echo strtoupper(preg_replace('/([a-z])([A-Z])/s','$1 $2', $value)) ?>
                </label>
            <?php } ?>
        </div>
    </div>
</div>
<div class="bestFit datedList container vertical centered">
    <?php foreach ($data as $key => &$item) {
        $year = explode("-", $item["dateCreated"])[0];

        if ($categoryYear != $year) {
            if ($categoryYear != -1) echo("</ul>");
            echo("<div class='year container'><h1>$year</h1><div></div></div>");
            echo('<ul class="container vertical stretched">');

            $categoryYear = $year;
        }
        
        $warningText = WarningText($item["warnings"]);
        $extraClasses = "";
        if ($item["warnings"]->Has("ExcessiveViolence") || $item["warnings"]->Has("Nsfw")) {
            $extraClasses .= "blurred";
        }
        ?>
        <li rating="<?php echo $item["rating"] ?>" warnings="<?php echo $item["warnings"]->raw ?>" focus="<?php echo CreateID($key) ?>">
            <div class="solid background fullscreen" style="background-color: var(--fg-accent-color);"></div>
            <?php
            // $item["media"]->Select($conn);
            
            if (count($item["media"]) > 0) {
                $url = FixURL($item["media"][0]["urlSmall"]);
                ?>
                <div class="<?php echo $extraClasses ?> image background fullscreen" style="background-image: url('<?php echo $url ?>');"></div>
            <?php }?>
            <div class="stretched content container vertical">
                <div class="container">
                    <h1 class="title"><?php echo $item["title"] ?></h1>
                    <?php if ($warningText !== "") { ?>
                        <div class="rating subContainer">
                            <h2><?php echo $warningText ?></h2>
                        </div>
                    <?php } ?>
                </div>
                <div class="separator"></div>
                <div class="description">
                    <p><?php echo $item["description"] ?></p>
                </div>
            </div>
        </li>
    <?php } ?>
    </ul> <?php // shhhhh shut up phpstorm. i am thinking 3 braincells ahead of you ?>
</div>
<div id="artFocus" class="fullscreen blur">
    <?php foreach ($data as $key => &$item) { ?>
    <div id="<?php echo CreateID($key) ?>" class="focus fullscreen container vertical stretched">
        <div class="header container">
            <h1>VIEW_COLLECTION // <?php echo $item["title"] ?></h1>
            <div class="close"></div>
        </div>
        <div class="separator"></div>
        <div class="entries container stretched">
            <?php if (count($item["media"]) > 1) { ?>
            <div class="left control"></div>
            <?php } ?>
            <div class="viewport container">
                <?php foreach ($item["media"] as $mediaKey => $media) { ?>
                    <div id="<?php echo CreateID($key, $mediaKey) ?>" class="entry fullscreen container vertical">
                        <img src="<?php echo FixURL($media["url"]) ?>" class="content">
                        <div class="data subContainer container">
                            <h1><?php echo $media["title"] ?></h1>
                            <div class="separator"></div>
                            <p><?php echo $media["description"] ?></p>
                        </div>
                    </div>
                <?php } ?>
            </div>
            <?php if (count($item["media"]) > 1) { ?>
                <div class="right control"></div>
            <?php } ?>
        </div>
    </div>
    <?php } ?>
</div>
