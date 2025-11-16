<?php
$barData = [
    ["name" => "PROFILE", "page" => "profile", "image" => "/public/images/redshiftlean.png", "color" => "pink" ],
    ["name" => "ARTWORK", "page" => "artwork", "image" => "/public/images/star.jpg", "color" => "lime" ],
    ["name" => "GAMES", "page" => "games", "image" => "/public/images/star.jpg", "color" => "blue" ],
    ["name" => "COMMISSION", "page" => "commission", "image" => "/public/images/solidsnake-mgs.gif", "color" => "red" ],
];
?>

<!DOCTYPE html>
<html>
    <head>
        <title>.RYEN</title>
        <meta name="viewport" content="width=device-width,initial-scale=1"/>
        <link rel="stylesheet" type="text/css" href="/public/css/style.css">
        <script type="module" src="/public/bundle.js"></script>
    </head>
    <body>
        <div id="menu" class="fullscreen">
            <div class="background fullscreen"></div>
            <div class="bar area container vertical">
                <h1 class="title">.MENU</h1>
                <ul class="container vertical centered">
                    <?php foreach ($barData as $item) { ?>
                        <li target="<?php echo $item["page"] ?>">
                            <h1 class="name">.<?php echo $item["name"] ?></h1>
                            <div class="hover fullscreen">
                                <div style="background-color: <?php echo $item["color"] ?>;" class="background filler fullscreen"></div>
                                <div style="background-image: url('<?php echo $item["image"] ?>');" class="image filler fullscreen"></div>
                            </div>
                        </li>
                    <?php } ?>
                </ul>
                <div class="debug">
                    <h3>1280x720 : SIZE</h3>
                    <h3>MenuWindow : CLASS</h3>
                </div>
            </div>
        </div>
        <div id="menuHint">
            <div class="hint"></div>
            <div class="click"></div>
        </div>
        <div id="pages" class="fullscreen">
            
        </div>
        <div id="gridBackground"></div>
    </body>
</html>
