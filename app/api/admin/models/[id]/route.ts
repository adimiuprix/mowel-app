import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { isUserAdmin, updateModel } from "@/lib/db/admin";

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await auth.api.getSession({
      headers: request.headers,
    });

    if (!session?.user?.email || !(await isUserAdmin(session.user.email))) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    const body = await request.json();
    const {
      name,
      description,
      openRouterModelName,
      inputPricePerToken,
      outputPricePerToken,
      isActive,
    } = body;

    const updateData: any = {};
    if (name !== undefined) updateData.name = name;
    if (description !== undefined) updateData.description = description;
    if (openRouterModelName !== undefined)
      updateData.openRouterModelName = openRouterModelName;
    if (inputPricePerToken !== undefined)
      updateData.inputPricePerToken = parseFloat(inputPricePerToken);
    if (outputPricePerToken !== undefined)
      updateData.outputPricePerToken = parseFloat(outputPricePerToken);
    if (isActive !== undefined) updateData.isActive = isActive;

    const model = await updateModel(params.id, updateData);

    return NextResponse.json({ success: true, data: model });
  } catch (error) {
    console.error("Error updating model:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}
